export default function StatSection() {
    return (
        <section className="py-16 bg-amber-500">
            <div className="w-full mx-auto px-4">
                <div className="grid grid-cols-3 text-center gap-8">
                    <div className="bg-white p-8 rounded-3xl border-8 border-white transform rotate-2">
                        <div className=" text-5xl font-black text-primary mb-2">
                            $2.5M+
                        </div>
                        <div className="text-foreground font-bold text-xl">
                            TOTAL FUNDED! 💰
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-3xl border-8 border-white transform -rotate-1">
                        <div className="text-5xl font-black text-primary mb-2">
                            150+
                        </div>
                        <div className="text-foreground font-bold text-xl">
                            ACTIVE CAMPAIGN 🚀
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-3xl border-8 border-white transform rotate-1">
                        <div className="text-5xl font-black text-primary mb-2">
                            5000+
                        </div>
                        <div className="text-foreground font-bold text-xl">
                            SUPPORTERS! 🫂
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}