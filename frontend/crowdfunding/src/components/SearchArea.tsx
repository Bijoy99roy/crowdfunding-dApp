import { Search } from "lucide-react";
import { Input } from "./ui/input";


export default function SearchArea({ searchTerm, handleSearch }: { searchTerm: any, handleSearch: any }) {
    return (
        <section className="py-30">
            <div className="w-screen mx-auto px-4">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-4xl font-black mb-6 transform -rotate-1">
                        FIND YOUR NEXT BIG PROJECT
                    </h2>
                    <div className="bg-primary text-white p-4 rounded-3xl mb-8 font-bold text-lg transform rotate-1">
                        SEARCH THROUGH ALL AMAZING WEB3 PROJECTS
                    </div>
                    <div className=" relative">

                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search projects or keywords"
                            className="pl-14 pr-4 py-6 text-lg rounded-3xl border-secondary border-8 bg-white font-bold"
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}