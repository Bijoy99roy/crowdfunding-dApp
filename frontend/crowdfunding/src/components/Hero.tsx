import { Plus, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";

export default function Hero() {
    return (
        <section className="w-screen bg-secondary my-20 py-10 shadow-xs">
            <div className="max-w-4xl mx-auto text-center relative z-10 px-6">
                <h2 className="text-6xl font-black mb-6 text-foreground transform -rotate-1">
                    FUND THE
                    <span className="text-primary block transform rotate-2">
                        FUTURE OF WEB3!
                    </span>
                </h2>

                <div className="bg-primary text-white p-6 rounded-3xl mb-8 font-bold text-2xl border-8 border-white transform rotate-1 inline-block">
                    DISCOVER AMAZING PROJECTS! SUPPORT INNOVATION! CHANGE THE WORLD!
                </div>

                <p className="text-xl text-muted-foreground mb-8 font-semibold max-w-2xl mx-auto">
                    Join a community of builders creating the decentralized future with blockchain technology!
                </p>
                <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
                    <Link to="/add-campaigns">
                        <Button className="rounded-2xl text-xl py-8 px-12 cursor-pointer">
                            <Plus size={32} />
                            START YOUR CAMPAIGN
                        </Button>
                    </Link>
                    <Link to="/browse-campaigns">
                        <Button className="rounded-2xl text-xl py-8 px-12 cursor-pointer">
                            <Zap className="w-6 h-6" />
                            EXPLORE PROJECTS!!
                        </Button>
                    </Link>
                </div>

            </div>
        </section>
    )
}
