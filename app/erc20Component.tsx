"use client";
import { Address, isAddress, formatUnits } from "viem";
import { ConnectPublicClient, ConnectWalletClient } from "./client";
import { useState } from "react";

// Стандартный ERC20 ABI (только нужные функции)
const erc20Abi = [
    {
        "constant": true,
        "inputs": [],
        "name": "name",
        "outputs": [{"name": "", "type": "string"}],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "symbol",
        "outputs": [{"name": "", "type": "string"}],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "decimals",
        "outputs": [{"name": "", "type": "uint8"}],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "totalSupply",
        "outputs": [{"name": "", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [{"name": "_owner", "type": "address"}],
        "name": "balanceOf",
        "outputs": [{"name": "balance", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": false,
        "inputs": [
            {"name": "_to", "type": "address"},
            {"name": "_value", "type": "uint256"}
        ],
        "name": "transfer",
        "outputs": [{"name": "", "type": "bool"}],
        "type": "function"
    }
] as const;

export default function ERC20Component() {
    const [tokenAddress, setTokenAddress] = useState("");
    const [userAddress, setUserAddress] = useState("");
    const [recipientAddress, setRecipientAddress] = useState("");
    const [transferAmount, setTransferAmount] = useState("");
    const [tokenInfo, setTokenInfo] = useState<{
        name: string;
        symbol: string;
        decimals: number;
        totalSupply: string;
        balance: string;
    } | null>(null);
    const [loading, setLoading] = useState(false);

    const setValue = (setter: any) => (evt: any) => setter(evt.target.value);

    async function fetchTokenInfo() {
        if (!tokenAddress || !isAddress(tokenAddress)) {
            alert("Пожалуйста, введите корректный адрес токена");
            return;
        }

        if (!userAddress || !isAddress(userAddress)) {
            alert("Пожалуйста, введите корректный адрес пользователя");
            return;
        }

        setLoading(true);
        try {
            const publicClient = ConnectPublicClient();
            const checkedTokenAddress = tokenAddress as Address;
            const checkedUserAddress = userAddress as Address;

            // Получаем информацию о токене
            const [name, symbol, decimals, totalSupply, balance] = await Promise.all([
                publicClient.readContract({
                    address: checkedTokenAddress,
                    abi: erc20Abi,
                    functionName: 'name',
                }),
                publicClient.readContract({
                    address: checkedTokenAddress,
                    abi: erc20Abi,
                    functionName: 'symbol',
                }),
                publicClient.readContract({
                    address: checkedTokenAddress,
                    abi: erc20Abi,
                    functionName: 'decimals',
                }),
                publicClient.readContract({
                    address: checkedTokenAddress,
                    abi: erc20Abi,
                    functionName: 'totalSupply',
                }),
                publicClient.readContract({
                    address: checkedTokenAddress,
                    abi: erc20Abi,
                    functionName: 'balanceOf',
                    args: [checkedUserAddress],
                }),
            ]);

            setTokenInfo({
                name: name as string,
                symbol: symbol as string,
                decimals: Number(decimals),
                totalSupply: formatUnits(totalSupply as bigint, Number(decimals)),
                balance: formatUnits(balance as bigint, Number(decimals)),
            });
        } catch (error) {
            console.error("Ошибка при получении информации о токене:", error);
            alert(`Ошибка: ${error}`);
        } finally {
            setLoading(false);
        }
    }

    async function transferTokens() {
        if (!tokenAddress || !isAddress(tokenAddress)) {
            alert("Пожалуйста, введите корректный адрес токена");
            return;
        }

        if (!recipientAddress || !isAddress(recipientAddress)) {
            alert("Пожалуйста, введите корректный адрес получателя");
            return;
        }

        if (!transferAmount || isNaN(Number(transferAmount)) || Number(transferAmount) <= 0) {
            alert("Пожалуйста, введите корректную сумму для перевода");
            return;
        }

        setLoading(true);
        try {
            const walletClient = ConnectWalletClient();
            const publicClient = ConnectPublicClient();
            const checkedTokenAddress = tokenAddress as Address;
            const checkedRecipientAddress = recipientAddress as Address;

            // Получаем decimals токена
            const decimals = await publicClient.readContract({
                address: checkedTokenAddress,
                abi: erc20Abi,
                functionName: 'decimals',
            });

            // Конвертируем сумму в wei (с учетом decimals)
            const amount = BigInt(Number(transferAmount) * Math.pow(10, Number(decimals)));

            // Получаем адрес отправителя
            const [senderAddress] = await walletClient.getAddresses();

            // Выполняем транзакцию
            const hash = await walletClient.writeContract({
                address: checkedTokenAddress,
                abi: erc20Abi,
                functionName: 'transfer',
                args: [checkedRecipientAddress, amount],
                account: senderAddress,
            });

            alert(`Транзакция отправлена! Hash: ${hash}\nОжидайте подтверждения...`);
            
            // Ждем подтверждения
            const receipt = await publicClient.waitForTransactionReceipt({ hash });
            alert(`Транзакция подтверждена! Блок: ${receipt.blockNumber}`);
            
            // Обновляем баланс
            if (userAddress) {
                fetchTokenInfo();
            }
        } catch (error: any) {
            console.error("Ошибка при переводе токенов:", error);
            alert(`Ошибка: ${error.message || error}`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card">
            <h2 className="text-xl font-bold mb-4">ERC20 Token Component</h2>
            
            <div className="mb-4">
                <label className="block mb-2">
                    Адрес токена (ERC20):
                    <input
                        className="w-full p-2 border rounded mt-1"
                        placeholder="0x..."
                        value={tokenAddress}
                        onChange={setValue(setTokenAddress)}
                    />
                </label>
            </div>

            <div className="mb-4">
                <label className="block mb-2">
                    Адрес пользователя (для проверки баланса):
                    <input
                        className="w-full p-2 border rounded mt-1"
                        placeholder="0x..."
                        value={userAddress}
                        onChange={setValue(setUserAddress)}
                    />
                </label>
            </div>

            <button
                className="px-8 py-2 rounded-md flex flex-row items-center justify-center border border-[#1e2124] hover:border hover:border-indigo-600 shadow-md shadow-indigo-500/10 mb-4"
                onClick={fetchTokenInfo}
                disabled={loading}
            >
                <h1 className="text-center">{loading ? "Загрузка..." : "Получить информацию о токене"}</h1>
            </button>

            {tokenInfo && (
                <div className="mb-4 p-4 bg-gray-100 rounded">
                    <h3 className="font-bold mb-2">Информация о токене:</h3>
                    <p><b>Название:</b> {tokenInfo.name}</p>
                    <p><b>Символ:</b> {tokenInfo.symbol}</p>
                    <p><b>Decimals:</b> {tokenInfo.decimals}</p>
                    <p><b>Общий supply:</b> {tokenInfo.totalSupply} {tokenInfo.symbol}</p>
                    <p><b>Баланс пользователя:</b> {tokenInfo.balance} {tokenInfo.symbol}</p>
                </div>
            )}

            <div className="mb-4">
                <label className="block mb-2">
                    Адрес получателя:
                    <input
                        className="w-full p-2 border rounded mt-1"
                        placeholder="0x..."
                        value={recipientAddress}
                        onChange={setValue(setRecipientAddress)}
                    />
                </label>
            </div>

            <div className="mb-4">
                <label className="block mb-2">
                    Сумма для перевода:
                    <input
                        className="w-full p-2 border rounded mt-1"
                        type="number"
                        step="0.000001"
                        placeholder="0.0"
                        value={transferAmount}
                        onChange={setValue(setTransferAmount)}
                    />
                </label>
            </div>

            <button
                className="px-8 py-2 rounded-md flex flex-row items-center justify-center border border-[#1e2124] hover:border hover:border-indigo-600 shadow-md shadow-indigo-500/10"
                onClick={transferTokens}
                disabled={loading}
            >
                <h1 className="text-center">{loading ? "Обработка..." : "Перевести токены"}</h1>
            </button>
        </div>
    );
}

