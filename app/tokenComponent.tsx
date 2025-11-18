"use client";
import { Address, isAddress } from "viem";
import { contractAbi } from "./abi";
import { ConnectPublicClient } from "./client";
import { useState } from "react";
export default function TokenComponent() {
    const [contractAddress, setContractAddress] = useState("");
    const [tokenId, setTokenId] = useState("");
    const setValue = (setter: any) => (evt: any) => setter(evt.target.value);
    
    async function buttonClick() {
        try {
            if (!contractAddress) {
                alert("Please enter a contract address");
                return;
            }
            
            if (!isAddress(contractAddress)) {
                alert("Invalid contract address");
                return;
            }
            
            if (!tokenId) {
                alert("Please enter a token ID");
                return;
            }
            
            const checkedAddress = contractAddress as Address;
            const publicClient = ConnectPublicClient();
            
            // Use publicClient.readContract directly instead of getContract
            const symbol = await publicClient.readContract({
                address: checkedAddress,
                abi: contractAbi,
                functionName: 'symbol',
            });
            
            const name = await publicClient.readContract({
                address: checkedAddress,
                abi: contractAbi,
                functionName: 'name',
            });
            
            const token_id = BigInt(Number(tokenId));
            const owner = await publicClient.readContract({
                address: checkedAddress,
                abi: contractAbi,
                functionName: 'ownerOf',
                args: [token_id],
            });
            
            console.log(`Symbol: ${symbol}\nName: ${name}\nOwner: ${owner}`);
            alert(`Symbol: ${symbol}\nName: ${name}\nOwner of token_id ${token_id}: ${owner}`)
        } catch (error) {
            console.error("Error reading contract:", error);
            alert(`Error: ${error}`);
        }
    }
    return (
        <div className="card">
            <label>
                Address:
                <input
                    placeholder="Smart Contract Instance"
                    value={contractAddress}
                    onChange={setValue(setContractAddress)}
                ></input></label>
            <br />
            <label>Token Id:
                <input placeholder="1" value={tokenId} onChange={setValue(setTokenId)} />
            </label>
            <button
                className="px-8 py-2 rounded-md flex flex-row items-center justify-center border border-[#1e2124] hover:border hover:border-indigo-600 shadow-md shadow-indigo-500/10"
                onClick={buttonClick}>
                <h1 className="text-center">Token Info</h1>
            </button>
        </div>
    );
}