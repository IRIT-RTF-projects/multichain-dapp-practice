import { createWalletClient, createPublicClient, custom, http } from "viem";
import { sepolia } from "viem/chains";
import "viem/window";

const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111 in hex

export function ConnectPublicClient() {
    let transport;
    if (window.ethereum) {
        transport = custom(window.ethereum);
    } else {
        transport = http();
    }
    const publicClient = createPublicClient({
        chain: sepolia,
        transport: transport,
    });
    return publicClient;
}

export function ConnectWalletClient() {
    if (!window.ethereum) {
        const errorMessage = "Web3 wallet is not installed. Please install one to proceed.";
        throw new Error(errorMessage);
    }
    // EIP-1193 Ethereum Provider JavaScript API
    const transport = custom(window.ethereum);

    const walletClient = createWalletClient({
        chain: sepolia,
        transport: transport,
    });
    return walletClient;
}

export async function connectWallet() {
    const walletClient = ConnectWalletClient();
    const [address] = await walletClient.requestAddresses();
    return address;
}

export async function getAccountInfo() {
    const walletClient = ConnectWalletClient();
    const publicClient = ConnectPublicClient();
    const [address] = await walletClient.getAddresses();
    const balance = await publicClient.getBalance({ address });
    return { address, balance };
}

export async function getChainId(): Promise<string | null> {
    if (!window.ethereum) return null;
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    return chainId as string;
}

export function isSepoliaNetwork(chainId: string | null): boolean {
    return chainId === SEPOLIA_CHAIN_ID;
}

export async function switchToSepolia(): Promise<void> {
    if (!window.ethereum) {
        throw new Error("Web3 wallet is not installed.");
    }
    
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: SEPOLIA_CHAIN_ID }],
        });
    } catch (switchError: any) {
        // This error code indicates that the chain has not been added to MetaMask
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                        chainId: SEPOLIA_CHAIN_ID,
                        chainName: 'Sepolia',
                        nativeCurrency: {
                            name: 'ETH',
                            symbol: 'ETH',
                            decimals: 18
                        },
                        rpcUrls: ['https://sepolia.infura.io/v3/'],
                        blockExplorerUrls: ['https://sepolia.etherscan.io']
                    }],
                });
            } catch (addError) {
                console.error("Failed to add Sepolia network:", addError);
                throw new Error("Failed to add Sepolia network. Please add it manually in MetaMask.");
            }
        } else {
            console.error("Failed to switch to Sepolia:", switchError);
            throw new Error("Failed to switch to Sepolia network.");
        }
    }
}