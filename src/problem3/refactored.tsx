import { useMemo } from 'react';

// Types and Interfaces
interface WalletBalance {
	currency: string;
	amount: number;
	blockchain: string; // Added missing property
}

interface FormattedWalletBalance extends WalletBalance {
	formatted: string;
	usdValue: number;
}

interface Props extends BoxProps {
	// Add any additional props if needed
}

// Constants
const BLOCKCHAIN_PRIORITIES = {
	Osmosis: 100,
	Ethereum: 50,
	Arbitrum: 30,
	Zilliqa: 20,
	Neo: 20,
} as const;

type BlockchainType = keyof typeof BLOCKCHAIN_PRIORITIES;

// Utility function moved outside component for better performance
const getPriority = (blockchain: string): number => {
	return BLOCKCHAIN_PRIORITIES[blockchain as BlockchainType] ?? -99;
};

// Custom hook for wallet balances (assuming this exists)
const useWalletBalances = (): WalletBalance[] => {
	// Implementation would go here
	return [];
};

// Custom hook for prices (assuming this exists)
const usePrices = (): Record<string, number> => {
	// Implementation would go here
	return {};
};

// Main component
const WalletPage: React.FC<Props> = (props) => {
	const { ...rest } = props; // Removed unused children
	const balances = useWalletBalances();
	const prices = usePrices();

	// Memoized sorted and formatted balances
	const processedBalances = useMemo(() => {
		return balances
			.filter((balance) => {
				const balancePriority = getPriority(balance.blockchain);
				// Fixed logic: filter OUT negative/zero amounts and invalid priorities
				return balancePriority > -99 && balance.amount > 0;
			})
			.sort((left, right) => {
				const leftPriority = getPriority(left.blockchain);
				const rightPriority = getPriority(right.blockchain);

				// Fixed sort logic: higher priority first (descending order)
				if (leftPriority !== rightPriority) {
					return rightPriority - leftPriority;
				}

				// Secondary sort by amount (descending)
				return right.amount - left.amount;
			})
			.map((balance): FormattedWalletBalance => {
				const usdValue =
					(prices[balance.currency] ?? 0) * balance.amount;
				return {
					...balance,
					formatted: balance.amount.toFixed(2), // More precise formatting
					usdValue,
				};
			});
	}, [balances, prices]);

	// Memoized rows to prevent unnecessary re-renders
	const rows = useMemo(() => {
		return processedBalances.map((balance) => (
			<WalletRow
				key={`${balance.blockchain}-${balance.currency}`} // Better key using unique identifier
				amount={balance.amount}
				usdValue={balance.usdValue}
				formattedAmount={balance.formatted}
				currency={balance.currency}
				blockchain={balance.blockchain}
			/>
		));
	}, [processedBalances]);

	return <div {...rest}>{rows}</div>;
};

// WalletRow component (assuming this exists)
interface WalletRowProps {
	amount: number;
	usdValue: number;
	formattedAmount: string;
	currency: string;
	blockchain: string;
}

const WalletRow: React.FC<WalletRowProps> = ({
	amount,
	usdValue,
	formattedAmount,
	currency,
	blockchain,
}) => {
	return (
		<div>
			<span>{currency}</span>
			<span>{formattedAmount}</span>
			<span>${usdValue.toFixed(2)}</span>
			<span>{blockchain}</span>
		</div>
	);
};

export default WalletPage;
