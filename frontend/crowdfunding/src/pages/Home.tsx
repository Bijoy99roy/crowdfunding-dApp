import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import StatSection from "@/components/StatsSection";
import { getEnvironmentBaseApi } from "@/utils/common";
import { useAnchorWallet } from "@solana/wallet-adapter-react";

export default function Home() {

    const wallet = useAnchorWallet();
    console.log(getEnvironmentBaseApi())
    return (
        <div className="h-screen">
            <Navbar wallet={wallet} />
            <Hero />
            <StatSection />
        </div>

    );
}