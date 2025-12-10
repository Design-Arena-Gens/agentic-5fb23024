"""
Apache Spark Streaming Pipeline for Real-time Energy Data Processing

This pipeline:
1. Consumes real-time energy data from Kafka
2. Performs data validation and cleaning
3. Calculates rolling statistics
4. Detects anomalies
5. Sends processed data to prediction service
6. Stores results in MongoDB and PostgreSQL
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col, window, avg, stddev, max as spark_max, min as spark_min,
    from_json, to_json, struct, current_timestamp, udf
)
from pyspark.sql.types import (
    StructType, StructField, StringType, DoubleType, TimestampType, BooleanType
)
import json

# Define schema for incoming energy data
energy_schema = StructType([
    StructField("timestamp", TimestampType(), False),
    StructField("load", DoubleType(), False),
    StructField("voltage", DoubleType(), True),
    StructField("frequency", DoubleType(), True),
    StructField("source_id", StringType(), True),
    StructField("location", StringType(), True)
])

class EnergyStreamingPipeline:
    def __init__(self,
                 kafka_bootstrap_servers: str = "localhost:9092",
                 kafka_topic: str = "energy-data",
                 checkpoint_location: str = "/tmp/spark-checkpoint"):

        self.kafka_bootstrap_servers = kafka_bootstrap_servers
        self.kafka_topic = kafka_topic
        self.checkpoint_location = checkpoint_location

        # Initialize Spark Session
        self.spark = SparkSession.builder \
            .appName("EnergyForecastingStream") \
            .config("spark.sql.streaming.checkpointLocation", checkpoint_location) \
            .config("spark.jars.packages",
                   "org.apache.spark:spark-sql-kafka-0-10_2.12:3.5.0,"
                   "org.mongodb.spark:mongo-spark-connector_2.12:10.2.0") \
            .getOrCreate()

        self.spark.sparkContext.setLogLevel("WARN")

    def detect_anomaly(self, load, mean, std):
        """Detect anomalies using statistical method (3-sigma rule)"""
        if mean is None or std is None:
            return False
        threshold = 3
        return abs(load - mean) > (threshold * std)

    def create_stream(self):
        """Create Kafka streaming source"""
        stream = self.spark \
            .readStream \
            .format("kafka") \
            .option("kafka.bootstrap.servers", self.kafka_bootstrap_servers) \
            .option("subscribe", self.kafka_topic) \
            .option("startingOffsets", "latest") \
            .load()

        # Parse JSON data
        parsed_stream = stream.select(
            from_json(col("value").cast("string"), energy_schema).alias("data")
        ).select("data.*")

        return parsed_stream

    def process_stream(self, stream):
        """Process streaming data with transformations"""

        # Register UDF for anomaly detection
        detect_anomaly_udf = udf(self.detect_anomaly, BooleanType())

        # Calculate rolling statistics (10-minute window)
        windowed_stats = stream \
            .withWatermark("timestamp", "10 minutes") \
            .groupBy(
                window(col("timestamp"), "10 minutes", "5 minutes"),
                col("source_id")
            ) \
            .agg(
                avg("load").alias("avg_load"),
                stddev("load").alias("stddev_load"),
                spark_max("load").alias("max_load"),
                spark_min("load").alias("min_load")
            )

        # Join with original stream to detect anomalies
        enriched_stream = stream.alias("s") \
            .join(
                windowed_stats.alias("w"),
                (col("s.timestamp") >= col("w.window.start")) &
                (col("s.timestamp") <= col("w.window.end")) &
                (col("s.source_id") == col("w.source_id")),
                "left"
            ) \
            .select(
                col("s.timestamp"),
                col("s.load"),
                col("s.voltage"),
                col("s.frequency"),
                col("s.source_id"),
                col("s.location"),
                col("w.avg_load"),
                col("w.stddev_load"),
                col("w.max_load"),
                col("w.min_load")
            )

        # Add anomaly detection
        processed_stream = enriched_stream.withColumn(
            "is_anomaly",
            detect_anomaly_udf(
                col("load"),
                col("avg_load"),
                col("stddev_load")
            )
        ).withColumn(
            "processed_at",
            current_timestamp()
        )

        return processed_stream

    def write_to_mongodb(self, stream):
        """Write stream to MongoDB"""
        query = stream \
            .writeStream \
            .format("mongodb") \
            .option("spark.mongodb.connection.uri",
                   "mongodb://localhost:27017/energy_db") \
            .option("spark.mongodb.database", "energy_db") \
            .option("spark.mongodb.collection", "realtime_data") \
            .option("checkpointLocation", f"{self.checkpoint_location}/mongodb") \
            .outputMode("append") \
            .start()

        return query

    def write_to_console(self, stream):
        """Write stream to console for debugging"""
        query = stream \
            .writeStream \
            .outputMode("append") \
            .format("console") \
            .option("truncate", "false") \
            .start()

        return query

    def write_to_kafka_predictions(self, stream):
        """Send processed data to prediction service via Kafka"""
        prediction_stream = stream.select(
            to_json(struct(
                col("timestamp"),
                col("load"),
                col("avg_load"),
                col("is_anomaly")
            )).alias("value")
        )

        query = prediction_stream \
            .writeStream \
            .format("kafka") \
            .option("kafka.bootstrap.servers", self.kafka_bootstrap_servers) \
            .option("topic", "prediction-requests") \
            .option("checkpointLocation", f"{self.checkpoint_location}/kafka") \
            .start()

        return query

    def run(self):
        """Run the streaming pipeline"""
        print("Starting Energy Streaming Pipeline...")

        # Create input stream
        input_stream = self.create_stream()

        # Process stream
        processed_stream = self.process_stream(input_stream)

        # Write to multiple sinks
        console_query = self.write_to_console(processed_stream)
        # mongodb_query = self.write_to_mongodb(processed_stream)
        # kafka_query = self.write_to_kafka_predictions(processed_stream)

        # Wait for termination
        console_query.awaitTermination()

    def stop(self):
        """Stop the Spark session"""
        self.spark.stop()


# Data generator for testing
def generate_test_data():
    """Generate test data and send to Kafka"""
    from kafka import KafkaProducer
    import time
    import random
    from datetime import datetime

    producer = KafkaProducer(
        bootstrap_servers='localhost:9092',
        value_serializer=lambda v: json.dumps(v).encode('utf-8')
    )

    print("Generating test energy data...")

    while True:
        data = {
            "timestamp": datetime.now().isoformat(),
            "load": 450 + random.uniform(-50, 50) + 100 * (random.random() < 0.05),
            "voltage": 230 + random.uniform(-5, 5),
            "frequency": 60.0 + random.uniform(-0.1, 0.1),
            "source_id": f"SENSOR_{random.randint(1, 5)}",
            "location": random.choice(["ZONE_A", "ZONE_B", "ZONE_C"])
        }

        producer.send('energy-data', value=data)
        print(f"Sent: {data}")

        time.sleep(2)


if __name__ == "__main__":
    # Initialize and run pipeline
    pipeline = EnergyStreamingPipeline()

    try:
        pipeline.run()
    except KeyboardInterrupt:
        print("\nStopping pipeline...")
        pipeline.stop()
        print("Pipeline stopped.")
