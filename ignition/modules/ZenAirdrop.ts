import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("ZenAirdropModule", (m) => {
  const merkleRoot =
    "0x50cbdbb3db2c4d216756bfb397148246bed3efa913cb872987d40d03b41b5d02";
  const zenToken = m.contract("ZenToken", ["ZenToken", "ZEN"]);

  const zenAirdrop = m.contract("ZenAirdrop", [zenToken, merkleRoot]);

  m.call(zenToken, "mint", [
    zenAirdrop,
    m.getParameter("supply", "1000000000000000000000"),
  ]);

  return { zenToken, zenAirdrop };
});
