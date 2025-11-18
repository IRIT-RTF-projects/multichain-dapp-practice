"use client";
import { useState } from "react";
import { ConnectWalletClient, ConnectPublicClient } from "./client";

export default function WalletComponent() {
    const [address, setAddress] = useState("");
    const [balance, setBalance] = useState(BigInt(0));
    async function handleClick() {
        try {
            const walletClient = ConnectWalletClient();
            const publicClient = ConnectPublicClient();
            
            // Request connection to MetaMask - this will prompt the user
            const [address] = await walletClient.requestAddresses();
            const balance: bigint = await publicClient.getBalance({ address });
            setAddress(address);
            setBalance(balance);
        } catch (error) {
            console.log(address, balance)
            alert(`Connection failed: ${error}`);
        }
    }

    return (
        <div className="card">
            <Status address={address} balance={balance} />
            <button className="px-8 py-2 rounded-md flex flex-row items-center justify-center border border-[#1e2124] hover:border hover:border-indigo-600 shadow-md shadow-indigo-500/10" onClick={handleClick}>
                <h1 className="mx-auto">Connect Wallet</h1>
            </button >
        </div >
    );
}

function Status({
    address,
    balance,
}: {
    address: string | null;
    balance: BigInt;
}) {
    if (!address) {
        return (
            <div className="flex items-center">
                <div className="border bg-red-600 border-red-600 rounded-full w-1.5 h-1.5 mr-2 my-8"></div>
                <div>Disconnected</div>
            </div>
        );
    }
    return (
        <div className="flex items-center w-full">
            <div className="border bg-green-500 border-green-500 rounded-full w-1.5 h-1.5 mr-2 my-8"></div>
            <div className="text-s md:text-s">
                {address} <br /> <b>Balance:</b> {balance.toString()} <b>Wei</b>
            </div>
        </div>
    );
}