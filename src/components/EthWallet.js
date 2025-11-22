// src/components/EthWallet.js
import React, { useState } from 'react';
import Web3 from 'web3';

const EthWallet = () => {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('info'); // 'info' | 'success' | 'error'

  const setStatusMsg = (msg, type = 'info') => {
    setStatus(msg);
    setStatusType(type);
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setStatusMsg('No Ethereum provider found. Please install MetaMask.', 'error');
        return;
      }

      const _web3 = new Web3(window.ethereum);
      setWeb3(_web3);

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const selectedAccount = accounts[0];
      setAccount(selectedAccount);
      setStatusMsg('Wallet connected.', 'success');

      const weiBalance = await _web3.eth.getBalance(selectedAccount);
      const ethBalance = _web3.utils.fromWei(weiBalance, 'ether');
      setBalance(ethBalance);
    } catch (err) {
      console.error(err);
      setStatusMsg('Failed to connect wallet.', 'error');
    }
  };

  const refreshBalance = async () => {
    if (!web3 || !account) return;
    try {
      const weiBalance = await web3.eth.getBalance(account);
      const ethBalance = web3.utils.fromWei(weiBalance, 'ether');
      setBalance(ethBalance);
      setStatusMsg('Balance refreshed.', 'success');
    } catch (err) {
      console.error(err);
      setStatusMsg('Failed to refresh balance.', 'error');
    }
  };

  const sendEth = async (e) => {
    e.preventDefault();
    if (!web3 || !account) {
      setStatusMsg('Connect your wallet first.', 'error');
      return;
    }
    if (!toAddress || !amount) {
      setStatusMsg('Please fill in recipient and amount.', 'error');
      return;
    }

    try {
      setStatusMsg('Sending transaction...', 'info');

      const valueInWei = web3.utils.toWei(amount, 'ether');

      await web3.eth.sendTransaction({
        from: account,
        to: toAddress,
        value: valueInWei,
      });

      setStatusMsg('Transaction sent successfully!', 'success');
      setAmount('');
      refreshBalance();
    } catch (err) {
      console.error(err);
      setStatusMsg('Transaction failed or rejected.', 'error');
    }
  };

  const statusClass =
    statusType === 'success'
      ? 'alert alert-success mt-3 mb-0'
      : statusType === 'error'
      ? 'alert alert-danger mt-3 mb-0'
      : 'alert alert-secondary mt-3 mb-0';

  return (
    <section className="container my-4">
      <div className="row justify-content-center">
        {/* dibuat lebih lebar: col-md-10 col-lg-8 */}
        <div className="col-md-10 col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h2 className="h4 mb-4 text-center">Simple ETH Wallet</h2>

              {/* Connect Wallet */}
              {!account ? (
                <button
                  type="button"
                  className="btn btn-primary w-100 mb-4"
                  onClick={connectWallet}
                >
                  Connect Wallet
                </button>
              ) : (
                <div className="mb-4">
                  <div className="small text-muted">Connected account</div>
                  <div className="font-monospace small mb-2">
                    {account}
                  </div>
                  <div className="d-flex align-items-center">
                    <span className="fw-semibold me-2">
                      Balance: {balance} ETH
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={refreshBalance}
                    >
                      Refresh
                    </button>
                  </div>
                </div>
              )}

              {/* Send ETH Form */}
              <h3 className="h5 mb-3">Send ETH</h3>
              <form onSubmit={sendEth}>
                <div className="mb-3">
                  <label className="form-label">Recipient Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="0x..."
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Amount (ETH)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="form-control"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.01"
                  />
                </div>
                <button type="submit" className="btn btn-success w-100">
                  Send
                </button>
              </form>

              {/* Status */}
              {status && <div className={statusClass}>{status}</div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EthWallet;
