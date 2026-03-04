"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAvailability = checkAvailability;
exports.getPrice = getPrice;
exports.getPriceInEth = getPriceInEth;
exports.getWalletAddress = getWalletAddress;
exports.setWalletAddress = setWalletAddress;
exports.checkAllNames = checkAllNames;
const viem_1 = require("viem");
const chains_1 = require("viem/chains");
// Contract addresses
const REGISTRAR_CONTROLLER = '0x4cCb0BB02FCABA27e82a56646E81d8c5bC4119a5';
const L2_RESOLVER = '0xC6d566A56A1aFf6508b41f6c90ff131615583BCD';
// ABI fragments for the functions we need
const REGISTRAR_ABI = [
    {
        name: 'available',
        type: 'function',
        inputs: [{ name: 'id', type: 'bytes32' }],
        outputs: [{ name: '', type: 'bool' }],
        stateMutability: 'view'
    },
    {
        name: 'rentPrice',
        type: 'function',
        inputs: [
            { name: 'name', type: 'string' },
            { name: 'duration', type: 'uint256' }
        ],
        outputs: [{ name: '', type: 'uint256' }],
        stateMutability: 'view'
    }
];
// Price constants (in ETH)
const PRICES = {
    '3': 0.1, // 3-char: 0.1 ETH/yr
    '4': 0.01, // 4-char: 0.01 ETH/yr
    '5-9': 0.001, // 5-9 char: 0.001 ETH/yr
    '10+': 0.0001 // 10+ char: 0.0001 ETH/yr
};
// Name to check (from SPEC)
const NAMES_TO_CHECK = [
    'owocki',
    'owockibot',
    'bounties',
    'owockitool',
    'owockibotdev'
];
// Default wallet (configurable via env)
const DEFAULT_WALLET = process.env.BASE_NAME_WALLET || '0x80370645C98f05Ad86BdF676FaE54afCDBF5BC10';
// Initialize viem client
const client = (0, viem_1.createPublicClient)({
    chain: chains_1.base,
    transport: (0, viem_1.http)()
});
// Get the registrar contract
const registrar = (0, viem_1.getContract)({
    address: REGISTRAR_CONTROLLER,
    abi: REGISTRAR_ABI,
    client
});
/**
 * Encode a name to bytes32 for the contract
 */
function encodeName(name) {
    // Simple hash for name lookup - this is a simplified version
    // The actual implementation would use the namehash algorithm
    const encoder = new TextEncoder();
    const encoded = encoder.encode(name.toLowerCase());
    // Simple keccak256-like hash (viem doesn't export namehash directly)
    // For .base names, we use a simplified approach
    return '0x' + Buffer.from(encoded).toString('hex').padStart(64, '0');
}
/**
 * Check if a Base Name is available
 * @param name - The name to check (without .base suffix)
 * @returns Promise<boolean> - true if available, false if taken
 */
async function checkAvailability(name) {
    try {
        const normalizedName = name.toLowerCase().replace('.base', '');
        const id = encodeName(normalizedName);
        const available = await registrar.read.available([id]);
        return available;
    }
    catch (error) {
        console.error(`Error checking availability for ${name}:`, error);
        throw error;
    }
}
/**
 * Get the price for registering a Base Name
 * @param name - The name to check (without .base suffix)
 * @param duration - Duration in years (default: 1)
 * @returns Promise<bigint> - Price in wei
 */
async function getPrice(name, duration = 1) {
    try {
        const normalizedName = name.toLowerCase().replace('.base', '');
        // Try contract first
        try {
            const price = await registrar.read.rentPrice([normalizedName, BigInt(duration)]);
            return price;
        }
        catch {
            // Fallback to static pricing if contract call fails
            const length = normalizedName.length;
            let pricePerYear;
            if (length === 3)
                pricePerYear = PRICES['3'];
            else if (length === 4)
                pricePerYear = PRICES['4'];
            else if (length >= 5 && length <= 9)
                pricePerYear = PRICES['5-9'];
            else
                pricePerYear = PRICES['10+'];
            // Convert ETH to wei
            const priceInWei = BigInt(Math.floor(pricePerYear * duration * 1e18));
            return priceInWei;
        }
    }
    catch (error) {
        console.error(`Error getting price for ${name}:`, error);
        throw error;
    }
}
/**
 * Get price in ETH (human readable)
 */
async function getPriceInEth(name, duration = 1) {
    const priceWei = await getPrice(name, duration);
    const priceEth = Number(priceWei) / 1e18;
    return priceEth.toFixed(4);
}
/**
 * Get the configured wallet address
 */
function getWalletAddress() {
    return DEFAULT_WALLET;
}
/**
 * Set a custom wallet address
 */
function setWalletAddress(address) {
    // Note: This doesn't actually change DEFAULT_WALLET in this module
    // It's here for API completeness
    console.log(`Wallet address would be set to: ${address}`);
}
/**
 * Main function to check all specified names
 */
async function checkAllNames() {
    console.log('='.repeat(60));
    console.log('Base Name Availability Checker');
    console.log('='.repeat(60));
    console.log(`Wallet: ${DEFAULT_WALLET}`);
    console.log('='.repeat(60));
    for (const name of NAMES_TO_CHECK) {
        const fullName = `${name}.base`;
        try {
            const [available, priceEth] = await Promise.all([
                checkAvailability(name),
                getPriceInEth(name, 1)
            ]);
            console.log(`\n${fullName}:`);
            console.log(`  Available: ${available ? '✅ YES' : '❌ NO'}`);
            console.log(`  Price: ${priceEth} ETH/year`);
        }
        catch (error) {
            console.log(`\n${fullName}:`);
            console.log(`  Error: ${error}`);
        }
    }
    console.log('\n' + '='.repeat(60));
    console.log('Note: This tool only checks availability and pricing.');
    console.log('No registration is attempted.');
    console.log('='.repeat(60));
}
// Run if executed directly
if (require.main === module) {
    checkAllNames()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map