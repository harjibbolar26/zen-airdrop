import csvParser from "csv-parser";
import { keccak256, parseUnits, solidityPacked } from "ethers";
import fs from "fs";
import { MerkleTree } from "merkletreejs";

interface Recipient {
  address: string;
  amount: string;
}

async function main() {
  const recipients: Recipient[] = [];

  await new Promise<void>((resolve, reject) => {
    fs.createReadStream("recipients.csv")
      .pipe(csvParser())
      .on("data", (row: any) => {
        recipients.push({
          address: row.address.trim(),
          amount: row.amount.trim(),
        });
      })
      .on("end", resolve)
      .on("error", reject);
  });

  if (recipients.length === 0) {
    throw new Error("No recipients found in the CSV file");
  }

  const leaves = recipients.map((r) => {
    const amountInWei = parseUnits(r.amount, 18);
    return keccak256(
      solidityPacked(["address", "uint256"], [r.address, amountInWei])
    );
  });

  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });

  const root = tree.getHexRoot();
  console.log("Merkle root:", root);

  const proofs = recipients.map((r, i) => {
    return {
      address: r.address,
      amount: r.amount,
      proof: tree.getHexProof(leaves[i]),
    };
  });

  fs.writeFileSync("proofs.json", JSON.stringify(proofs, null, 2));
  console.log("Proofs generated to proofs.json");
}

main().catch(console.error);
