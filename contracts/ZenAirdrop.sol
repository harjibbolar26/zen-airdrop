// SPDG-License-Identifier: MIT
pragma solidity ^0.8.26;

interface MinimalIERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
}

contract ZenAirdrop {
    bytes32 public merkleRoot;
    address public token;
    mapping(address => bool) public claimed;
    address public owner;

    event Claimed(address indexed who, uint256 amount);

    constructor(address token_, bytes32 merkleRoot_) {
        owner = msg.sender;
        token = token_;
        merkleRoot = merkleRoot_;
    }

    function setMerkleRoot(bytes32 merkleRoot_) external {
        require(msg.sender == owner, "Insufficient permission, only owner");
        merkleRoot = merkleRoot_;
    }

    function verifyProof(
        bytes32 leaf,
        bytes32[] calldata proof
    ) internal view returns (bool) {
        bytes32 computedHash = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 proofChild = proof[i];
            if (computedHash <= proofChild) {
                computedHash = keccak256(
                    abi.encodePacked(computedHash, proofChild)
                );
            } else {
                computedHash = keccak256(
                    abi.encodePacked(proofChild, computedHash)
                );
            }
        }
        return computedHash == merkleRoot;
    }

    function claim(uint256 amount, bytes32[] calldata proof) external {
        require(!claimed[msg.sender], "Airdrop Claied already");
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender, amount));
        require(verifyProof(leaf, proof), "Invalid proof");
        claimed[msg.sender] = true;

        require(
            MinimalIERC20(token).transfer(msg.sender, amount),
            "Transfer failed"
        );
        emit Claimed(msg.sender, amount);
    }
}
