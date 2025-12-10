// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title EnergyForecast
 * @dev Smart contract for storing and verifying energy demand predictions
 * @notice This contract enables decentralized, immutable storage of AI predictions
 */
contract EnergyForecast {

    struct Prediction {
        bytes32 predictionHash;      // Hash of prediction data
        uint256 timestamp;            // When prediction was made
        int256 predictedLoad;         // Predicted energy load (MW * 100 for precision)
        address submitter;            // Address that submitted prediction
        uint256 blockNumber;          // Block number when stored
        bool verified;                // Verification status
    }

    struct ModelVersion {
        bytes32 modelHash;           // Hash of model weights/architecture
        uint256 timestamp;           // When model was deployed
        string version;              // Version string
        uint256 accuracy;            // Model accuracy (percentage * 100)
        address deployer;            // Address that deployed model
    }

    // State variables
    address public owner;
    uint256 public predictionCount;
    uint256 public modelVersionCount;

    // Mappings
    mapping(uint256 => Prediction) public predictions;
    mapping(bytes32 => bool) public predictionExists;
    mapping(uint256 => ModelVersion) public modelVersions;
    mapping(address => uint256[]) public userPredictions;

    // Events
    event PredictionStored(
        uint256 indexed predictionId,
        bytes32 indexed predictionHash,
        uint256 timestamp,
        int256 predictedLoad,
        address indexed submitter
    );

    event PredictionVerified(
        uint256 indexed predictionId,
        bytes32 predictionHash,
        bool verified
    );

    event ModelVersionDeployed(
        uint256 indexed versionId,
        bytes32 indexed modelHash,
        string version,
        uint256 accuracy
    );

    event OwnershipTransferred(
        address indexed previousOwner,
        address indexed newOwner
    );

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier validLoad(int256 load) {
        require(load > 0, "Load must be positive");
        require(load < 1000000, "Load exceeds maximum");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
        predictionCount = 0;
        modelVersionCount = 0;
    }

    /**
     * @dev Store a new prediction on the blockchain
     * @param _predictionHash Hash of the prediction data (off-chain)
     * @param _timestamp Timestamp of prediction
     * @param _predictedLoad Predicted energy load (MW * 100)
     */
    function storePrediction(
        bytes32 _predictionHash,
        uint256 _timestamp,
        int256 _predictedLoad
    ) external validLoad(_predictedLoad) {
        require(!predictionExists[_predictionHash], "Prediction already exists");
        require(_timestamp > 0, "Invalid timestamp");

        uint256 predictionId = predictionCount;

        predictions[predictionId] = Prediction({
            predictionHash: _predictionHash,
            timestamp: _timestamp,
            predictedLoad: _predictedLoad,
            submitter: msg.sender,
            blockNumber: block.number,
            verified: false
        });

        predictionExists[_predictionHash] = true;
        userPredictions[msg.sender].push(predictionId);
        predictionCount++;

        emit PredictionStored(
            predictionId,
            _predictionHash,
            _timestamp,
            _predictedLoad,
            msg.sender
        );
    }

    /**
     * @dev Get prediction by ID
     * @param _predictionId ID of the prediction
     * @return Prediction data
     */
    function getPrediction(uint256 _predictionId)
        external
        view
        returns (
            bytes32 predictionHash,
            uint256 timestamp,
            int256 predictedLoad,
            address submitter,
            uint256 blockNumber,
            bool verified
        )
    {
        require(_predictionId < predictionCount, "Prediction does not exist");

        Prediction memory pred = predictions[_predictionId];
        return (
            pred.predictionHash,
            pred.timestamp,
            pred.predictedLoad,
            pred.submitter,
            pred.blockNumber,
            pred.verified
        );
    }

    /**
     * @dev Verify if a prediction hash exists
     * @param _predictionHash Hash to verify
     * @return exists Whether prediction exists
     * @return predictionId ID of the prediction
     */
    function verifyPredictionHash(bytes32 _predictionHash)
        external
        view
        returns (bool exists, uint256 predictionId)
    {
        exists = predictionExists[_predictionHash];

        if (exists) {
            // Find prediction ID (linear search - could be optimized)
            for (uint256 i = 0; i < predictionCount; i++) {
                if (predictions[i].predictionHash == _predictionHash) {
                    predictionId = i;
                    break;
                }
            }
        }

        return (exists, predictionId);
    }

    /**
     * @dev Mark a prediction as verified
     * @param _predictionId ID of prediction to verify
     */
    function verifyPrediction(uint256 _predictionId) external onlyOwner {
        require(_predictionId < predictionCount, "Prediction does not exist");

        predictions[_predictionId].verified = true;

        emit PredictionVerified(
            _predictionId,
            predictions[_predictionId].predictionHash,
            true
        );
    }

    /**
     * @dev Deploy a new model version
     * @param _modelHash Hash of the model
     * @param _version Version string
     * @param _accuracy Model accuracy (percentage * 100)
     */
    function deployModelVersion(
        bytes32 _modelHash,
        string memory _version,
        uint256 _accuracy
    ) external onlyOwner {
        require(_accuracy <= 10000, "Accuracy must be <= 100%");

        uint256 versionId = modelVersionCount;

        modelVersions[versionId] = ModelVersion({
            modelHash: _modelHash,
            timestamp: block.timestamp,
            version: _version,
            accuracy: _accuracy,
            deployer: msg.sender
        });

        modelVersionCount++;

        emit ModelVersionDeployed(
            versionId,
            _modelHash,
            _version,
            _accuracy
        );
    }

    /**
     * @dev Get latest model version
     * @return Model version data
     */
    function getLatestModelVersion()
        external
        view
        returns (
            bytes32 modelHash,
            uint256 timestamp,
            string memory version,
            uint256 accuracy,
            address deployer
        )
    {
        require(modelVersionCount > 0, "No models deployed");

        ModelVersion memory model = modelVersions[modelVersionCount - 1];
        return (
            model.modelHash,
            model.timestamp,
            model.version,
            model.accuracy,
            model.deployer
        );
    }

    /**
     * @dev Get predictions by user address
     * @param _user User address
     * @return Array of prediction IDs
     */
    function getUserPredictions(address _user)
        external
        view
        returns (uint256[] memory)
    {
        return userPredictions[_user];
    }

    /**
     * @dev Get total number of predictions
     * @return Total count
     */
    function getPredictionCount() external view returns (uint256) {
        return predictionCount;
    }

    /**
     * @dev Transfer ownership of contract
     * @param _newOwner New owner address
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "Invalid address");

        address previousOwner = owner;
        owner = _newOwner;

        emit OwnershipTransferred(previousOwner, _newOwner);
    }

    /**
     * @dev Get contract statistics
     * @return stats Array of statistics
     */
    function getStatistics()
        external
        view
        returns (
            uint256 totalPredictions,
            uint256 totalModels,
            uint256 currentBlock,
            address contractOwner
        )
    {
        return (
            predictionCount,
            modelVersionCount,
            block.number,
            owner
        );
    }
}
