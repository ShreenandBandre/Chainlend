// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./CLT.sol";

contract LendingPool {

    CLT public token;

    mapping(address => uint256) public deposits;
    mapping(address => uint256) public borrows;

    uint256 public totalDeposits;
    uint256 public totalBorrows;

    constructor(address _token) {
        token = CLT(_token);
    }

    function deposit(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");

        token.transferFrom(msg.sender, address(this), amount);

        deposits[msg.sender] += amount;
        totalDeposits += amount;
    }

    function borrow(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        require(deposits[msg.sender] >= amount, "Not enough collateral");

        borrows[msg.sender] += amount;
        totalBorrows += amount;

        token.transfer(msg.sender, amount);
    }

    function repay(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");

        token.transferFrom(msg.sender, address(this), amount);

        borrows[msg.sender] -= amount;
        totalBorrows -= amount;
    }

    function withdraw(uint256 amount) external {
        require(deposits[msg.sender] >= amount, "Insufficient deposit");
        require(deposits[msg.sender] - amount >= borrows[msg.sender], "Collateral locked");

        deposits[msg.sender] -= amount;
        totalDeposits -= amount;

        token.transfer(msg.sender, amount);
    }
}