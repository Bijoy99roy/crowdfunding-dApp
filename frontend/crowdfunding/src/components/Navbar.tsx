import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";
import { Plus, TrendingUp } from "lucide-react";
import type { AnchorWallet } from "@solana/wallet-adapter-react";

export default function Navbar({ wallet }: { wallet?: AnchorWallet }) {
    return (
        <nav className="fixed top-0 left-0 right-0  z-50">
            <div className="w-full  mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <Link className="flex items-center gap-2" to={"/"}>
                        <div className="text-3xl font-black text-primary transform -rotate-2">
                            FUNDSPACE
                        </div>
                        <div className="bg-secondary text-black px-2 py-1 rounded-full text-xs font-bold transform rotate-12">
                            WEB3!
                        </div>
                    </Link>
                    <div className="flex items-center gap-4">

                        <WalletMultiButton className="z-50" />
                        {wallet && (
                            <>
                                <Link to="/my-campaigns">
                                    <Button className="cursor-pointer">
                                        <TrendingUp className="w-4 h-4 mt-1" />
                                        My Campaigns
                                    </Button>
                                </Link>
                                <Link to="/add-campaigns">
                                    <Button className="cursor-pointer">
                                        <Plus className="w-4 h-4 mt-1" />
                                        Create Campaign
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>

        </nav>
    )
}