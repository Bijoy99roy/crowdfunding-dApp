/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/crowdfunding.json`.
 */
export type Crowdfunding = {
  address: "EgxYggCpvzU4Tss58pyTzHMg2oP7BP8AiAeY13ZSpnCj";
  metadata: {
    name: "crowdfunding";
    version: "0.1.0";
    spec: "0.1.0";
    description: "Created with Anchor";
  };
  instructions: [
    {
      name: "contributeCampaign";
      discriminator: [133, 52, 63, 169, 150, 239, 196, 19];
      accounts: [
        {
          name: "user";
          writable: true;
          signer: true;
        },
        {
          name: "campaignPdaVault";
          writable: true;
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        }
      ];
      args: [
        {
          name: "nonce";
          type: "u64";
        },
        {
          name: "amount";
          type: "u64";
        }
      ];
    },
    {
      name: "initializeCampaign";
      discriminator: [169, 88, 7, 6, 9, 165, 65, 132];
      accounts: [
        {
          name: "owner";
          writable: true;
          signer: true;
        },
        {
          name: "campaignPdaVault";
          writable: true;
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        }
      ];
      args: [
        {
          name: "nonce";
          type: "u64";
        },
        {
          name: "goal";
          type: "u64";
        },
        {
          name: "deadline";
          type: "i64";
        },
        {
          name: "title";
          type: "string";
        },
        {
          name: "description";
          type: "string";
        }
      ];
    },
    {
      name: "withdrawFunds";
      discriminator: [241, 36, 29, 111, 208, 31, 104, 217];
      accounts: [
        {
          name: "owner";
          writable: true;
          signer: true;
          relations: ["campaignPdaVault"];
        },
        {
          name: "campaignPdaVault";
          writable: true;
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        }
      ];
      args: [
        {
          name: "nonce";
          type: "u64";
        }
      ];
    }
  ];
  accounts: [
    {
      name: "campaign";
      discriminator: [50, 40, 49, 11, 157, 220, 229, 192];
    }
  ];
  events: [
    {
      name: "contributeCampaignEvent";
      discriminator: [178, 136, 245, 120, 184, 172, 244, 77];
    },
    {
      name: "initializeCampaignEvent";
      discriminator: [21, 49, 90, 148, 11, 204, 246, 144];
    },
    {
      name: "withdrawFundsEvent";
      discriminator: [58, 194, 121, 69, 49, 139, 53, 200];
    }
  ];
  errors: [
    {
      code: 6000;
      name: "insufficientFunds";
      msg: "Insufficient funds";
    },
    {
      code: 6001;
      name: "invalidTitleLength";
      msg: "Invalid title length";
    },
    {
      code: 6002;
      name: "invalidDescriptionLength";
      msg: "Invalid description length";
    },
    {
      code: 6003;
      name: "invalidAmount";
      msg: "Invalid amount";
    },
    {
      code: 6004;
      name: "campaignEnded";
      msg: "Campaign has ended, cannot contribute.";
    },
    {
      code: 6005;
      name: "campaignIsLive";
      msg: "Campaign is live";
    },
    {
      code: 6006;
      name: "overflow";
      msg: "Overflow occurred.";
    },
    {
      code: 6007;
      name: "alreadyWithdrawn";
      msg: "Funds already withdrawn";
    }
  ];
  types: [
    {
      name: "campaign";
      type: {
        kind: "struct";
        fields: [
          {
            name: "owner";
            type: "pubkey";
          },
          {
            name: "goal";
            type: "u64";
          },
          {
            name: "totalRaised";
            type: "u64";
          },
          {
            name: "deadline";
            type: "i64";
          },
          {
            name: "bump";
            type: "u8";
          },
          {
            name: "withdrawn";
            type: "bool";
          },
          {
            name: "donors";
            type: "u64";
          },
          {
            name: "nonce";
            type: "u64";
          },
          {
            name: "title";
            type: "string";
          },
          {
            name: "description";
            type: "string";
          }
        ];
      };
    },
    {
      name: "contributeCampaignEvent";
      type: {
        kind: "struct";
        fields: [
          {
            name: "contributor";
            type: "pubkey";
          },
          {
            name: "amount";
            type: "u64";
          }
        ];
      };
    },
    {
      name: "initializeCampaignEvent";
      type: {
        kind: "struct";
        fields: [
          {
            name: "owner";
            type: "pubkey";
          },
          {
            name: "goal";
            type: "u64";
          },
          {
            name: "title";
            type: "string";
          },
          {
            name: "description";
            type: "string";
          }
        ];
      };
    },
    {
      name: "withdrawFundsEvent";
      type: {
        kind: "struct";
        fields: [
          {
            name: "owner";
            type: "pubkey";
          },
          {
            name: "amount";
            type: "u64";
          }
        ];
      };
    }
  ];
};
