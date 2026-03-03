// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface ILayerZeroEndpoint {
    function send(
        uint16 _dstChainId,
        bytes calldata _destination,
        bytes calldata _payload,
        address payable _refundAddress,
        address _zroPaymentAddress,
        bytes calldata _adapterParams
    ) external payable;
}

interface ILayerZeroReceiver {
    function lzReceive(
        uint16 _srcChainId,
        bytes calldata _srcAddress,
        uint64 _nonce,
        bytes calldata _payload
    ) external;
}

contract CrossChainPool is ILayerZeroReceiver {
    using SafeERC20 for IERC20;

    IERC20 public token;
    ILayerZeroEndpoint public endpoint;
    address public owner;

    mapping(address => uint256) public deposits;
    mapping(address => uint256) public borrowPower;
    mapping(uint16 => bytes) public trustedRemote;

    event DepositSent(address indexed user, uint16 indexed dstChain, uint256 amount);
    event DepositSynced(address indexed user, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor(address _token, address _endpoint) {
        token = IERC20(_token);
        endpoint = ILayerZeroEndpoint(_endpoint);
        owner = msg.sender;
    }

    function setTrustedRemote(uint16 _chainId, bytes calldata _remote) external onlyOwner {
        trustedRemote[_chainId] = _remote;
    }

    function depositAndSend(uint256 amount, uint16 dstChainId) external payable {
        require(amount > 0, "Invalid amount");
        token.safeTransferFrom(msg.sender, address(this), amount);
        deposits[msg.sender] += amount;

        bytes memory payload = abi.encode(msg.sender, amount);
        bytes memory remote = trustedRemote[dstChainId];
        require(remote.length != 0, "Remote not set");

        endpoint.send{ value: msg.value }(
            dstChainId,
            remote,
            payload,
            payable(msg.sender),
            address(0),
            bytes("")
        );

        emit DepositSent(msg.sender, dstChainId, amount);
    }

    function lzReceive(uint16 _srcChainId, bytes calldata _srcAddress, uint64, bytes calldata _payload) external override {
        require(msg.sender == address(endpoint), "Only endpoint");
        require(keccak256(_srcAddress) == keccak256(trustedRemote[_srcChainId]), "Invalid source");

        (address user, uint256 amount) = abi.decode(_payload, (address, uint256));
        borrowPower[user] += amount;

        emit DepositSynced(user, amount);
    }

    function borrow(uint256 amount) external {
        require(borrowPower[msg.sender] >= amount, "Not enough borrow power");
        borrowPower[msg.sender] -= amount;
        token.safeTransfer(msg.sender, amount);
    }
}