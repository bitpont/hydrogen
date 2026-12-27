import { describe, expect, it } from "vitest";

import { getBitpontUsdcLinkProps, type BitpontUsdcSource } from "./bitpont-usdc";

describe("getBitpontUsdcLinkProps", () => {
  it.each(["base", "ethereum", "optimism", "arbitrum", "polygon"] as const)(
    "offers native USDC on %s without sending the customer to an unnecessary bridge",
    (network) => {
      expect(getBitpontUsdcLinkProps({ asset: "USDC", network })).toBeNull();

      const nativeToken: BitpontUsdcSource =
        network === "polygon" ? { asset: "POL", network } : { asset: "ETH", network };
      const swap = getBitpontUsdcLinkProps(nativeToken);
      expect(swap).toEqual({
        href: `https://www.bitpont.com/swap/${network}/${nativeToken.asset.toLowerCase()}/usdc/`,
        target: "_blank",
        rel: "noopener noreferrer",
      });

      for (const source of ["solana", "avalanche"] as const) {
        expect(
          getBitpontUsdcLinkProps({ asset: "USDC", network: source, destination: network }),
        ).toEqual({
          href: `https://www.bitpont.com/bridge/${source}/usdc/${network}/usdc/`,
          target: "_blank",
          rel: "noopener noreferrer",
        });
      }
    },
  );

  it("uses only the selected tokens and networks in the external link", () => {
    const selection = {
      asset: "USDC",
      network: "solana",
      destination: "base",
      checkoutUrl: "https://example.com/checkout?key=private",
    } as const;
    expect(getBitpontUsdcLinkProps(selection)?.href).toBe(
      "https://www.bitpont.com/bridge/solana/usdc/base/usdc/",
    );
    expect(getBitpontUsdcLinkProps({ asset: "ETH", network: "base" })?.href).toBe(
      "https://www.bitpont.com/swap/base/eth/usdc/",
    );
  });

  it.each([
    { asset: "USDC", network: "solana" },
    { asset: "USDC", network: "avalanche", destination: "base?key=private" },
    { asset: "ETH", network: "polygon" },
    { asset: "POL", network: "base" },
    { asset: "USDC.e", network: "solana", destination: "base" },
    { asset: "ETH", network: "../base" },
    { asset: "USDC", network: "optimism", destination: "base" },
  ])("returns null for unsupported JavaScript input %j", (source) => {
    expect(getBitpontUsdcLinkProps(source as BitpontUsdcSource)).toBeNull();
  });
});
