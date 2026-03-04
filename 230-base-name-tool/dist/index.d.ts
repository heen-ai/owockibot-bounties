/**
 * Base Name Tool - Bounty #230
 *
 * A tool to check availability and pricing for Base Names (.base.eth)
 *
 * Functions:
 * - checkAvailability(name: string): Promise<boolean>
 * - getPrice(name: string, duration: number): Promise<bigint>
 *
 * NOT includes register() - as per bounty requirements
 */
/**
 * Check if a Base Name is available
 * @param name - The name to check (without .base suffix)
 * @returns Promise<boolean> - true if available, false if taken
 */
export declare function checkAvailability(name: string): Promise<boolean>;
/**
 * Get the price for registering a Base Name
 * @param name - The name to check (without .base suffix)
 * @param duration - Duration in years (default: 1)
 * @returns Promise<bigint> - Price in wei
 */
export declare function getPrice(name: string, duration?: number): Promise<bigint>;
/**
 * Get price in ETH (human readable)
 */
export declare function getPriceInEth(name: string, duration?: number): Promise<string>;
/**
 * Get the configured wallet address
 */
export declare function getWalletAddress(): string;
/**
 * Set a custom wallet address
 */
export declare function setWalletAddress(address: string): void;
/**
 * Main function to check all specified names
 */
export declare function checkAllNames(): Promise<void>;
//# sourceMappingURL=index.d.ts.map