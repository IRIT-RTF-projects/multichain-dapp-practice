// import TokenComponent from "./tokenComponent";
import TokenComponent from "./tokenComponent";
import TransactionComponent from "./transactionComponent";
import WalletComponent from "./walletComponent";
import ERC20Component from "./erc20Component";

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <WalletComponent />
        <TransactionComponent />
        <TokenComponent />
        <ERC20Component />
      </div >
    </main >
  );
}
