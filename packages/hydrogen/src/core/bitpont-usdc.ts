const ethNetworks = ["arbitrum", "base", "ethereum", "optimism"] as const;
type EthNetwork = (typeof ethNetworks)[number];
type UsdcPaymentNetwork = EthNetwork | "polygon";

export type BitpontUsdcSource =
  | { asset: "ETH"; network: EthNetwork }
  | { asset: "POL"; network: "polygon" }
  | { asset: "USDC"; network: UsdcPaymentNetwork }
  | { asset: "USDC"; network: "avalanche" | "solana"; destination: UsdcPaymentNetwork };

/**
 * Builds an optional external link to review a swap or bridge into native USDC before checkout.
 * Only offer this when USDC payments are available to the customer and they ask for funding help.
 * Use a separate anchor labeled with the destination network, Bitpont and the possibility of fees.
 * Keep the cart's checkout link available. Following this link doesn't pay for the order.
 *
 * @example
 * ```tsx
 * const link = getBitpontUsdcLinkProps({ asset: "USDC", network: "solana", destination: "base" });
 * return link && <a {...link}>Review a USDC bridge to Base on Bitpont (fees may apply)</a>;
 * ```
 *
 * @param source The customer's selected asset and network. For USDC on Solana or Avalanche C-Chain,
 * ask the customer to choose a destination network supported by their wallet.
 * @returns Anchor attributes, or `null` for USDC already on a payment network or an unsupported route.
 * @publicDocs
 */
export function getBitpontUsdcLinkProps(
  source: BitpontUsdcSource,
): { href: string; target: "_blank"; rel: "noopener noreferrer" } | null {
  const { asset, network } = source;
  let href: string;

  if (asset === "USDC" && (network === "avalanche" || network === "solana")) {
    const { destination } = source;
    if (destination !== "polygon" && !ethNetworks.includes(destination)) return null;
    href = `https://www.bitpont.com/bridge/${network}/usdc/${destination}/usdc/`;
  } else if (asset === "ETH" && ethNetworks.includes(network)) {
    href = `https://www.bitpont.com/swap/${network}/eth/usdc/`;
  } else if (asset === "POL" && network === "polygon") {
    href = "https://www.bitpont.com/swap/polygon/pol/usdc/";
  } else {
    return null;
  }

  return { href, target: "_blank", rel: "noopener noreferrer" };
}
