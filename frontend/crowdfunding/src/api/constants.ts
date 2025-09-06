import idl from "./idl/crowdfunding.json";
import { Connection, clusterApiUrl } from "@solana/web3.js";

/* Constants for RPC Connection the Solana Blockchain */
export const commitmentLevel = "processed";
export const endpoint = clusterApiUrl("devnet");
export const connection = new Connection(endpoint, commitmentLevel);

/* Constants for the Deployed "Crowdfunding" Program */
export const crowdfundingprogramInterface = JSON.parse(JSON.stringify(idl));
