import { fetchAllCampaigns } from "@/anchorUtils/campaigns";
import Navbar from "@/components/Navbar";
import ProjectsList from "@/components/ProjectsList";
import Search from "@/components/SearchArea";
import { useEffect, useMemo, useState } from "react"
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type Crowdfunding } from "@/api/types/crowdfunding";
import { commitmentLevel, connection, crowdfundingprogramInterface } from "@/api/constants";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import type { CampaignAccount } from "@/types/campaign";
import ConnectWalletNotice from "@/components/ConnectWalletNotice";


export default function BrowseCampaign() {
    const [searchTerm, setSearchTerm] = useState("");
    const [allProjects, setAllProjects] = useState<anchor.ProgramAccount<CampaignAccount>[]>([]);
    const [filteredProjects, setFilteredProjects] = useState<anchor.ProgramAccount<CampaignAccount>[]>([]);
    const wallet = useAnchorWallet();

    const provider = useMemo(() => {
        if (!wallet) return null;
        return new anchor.AnchorProvider(connection, wallet, {
            preflightCommitment: commitmentLevel,
        });
    }, [wallet]);

    /* create the program interface combining the idl, and provider */
    const program = useMemo(() => {
        if (!provider) return null;
        return new Program(
            crowdfundingprogramInterface,
            provider
        ) as Program<Crowdfunding>;;
    }, [provider]);

    useEffect(() => {
        if (!program) return;
        (async () => {
            const allCampaigns = await fetchAllCampaigns(program);
            console.log(allCampaigns);
            setAllProjects(allCampaigns);
            setFilteredProjects(allCampaigns);
        })();
    }, [program])

    function handleSearch(value: string) {
        setSearchTerm(value)
        if (value.trim() === "") {
            setFilteredProjects(allProjects);
            return;
        }

        const filtered = allProjects.filter(project => project.account.title.toLowerCase().includes(value.toLowerCase()) || project.account.description.toLowerCase().includes(value.toLowerCase()))
        setFilteredProjects(filtered);
    }
    if (!wallet) {
        return (
            <section className="w-screen">
                <Navbar />
                <ConnectWalletNotice />
            </section>
        )
    }
    return (
        <div className="min-h-screen">
            <Navbar />
            <Search searchTerm={searchTerm} handleSearch={handleSearch} />
            <ProjectsList filteredProjects={filteredProjects} />
        </div>
    )
}