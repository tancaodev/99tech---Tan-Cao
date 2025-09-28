// Currency Swap Application
class CurrencySwap {
	constructor() {
		this.tokens = new Map();
		this.fromToken = 'ETH';
		this.toToken = 'USDC';
		this.fromAmount = 0;
		this.toAmount = 0;
		this.isLoading = false;

		this.initializeApp();
	}

	async initializeApp() {
		try {
			await this.loadTokenPrices();
			this.setupEventListeners();
			this.populateTokenDropdowns();
			this.updateExchangeRate();
			this.simulateBalances();
		} catch (error) {
			console.error('Failed to initialize app:', error);
			this.showError(
				'Failed to load token data. Please refresh the page.'
			);
		}
	}

	async loadTokenPrices() {
		try {
			const response = await fetch(
				'https://interview.switcheo.com/prices.json'
			);
			if (!response.ok) {
				throw new Error('Failed to fetch token prices');
			}

			const priceData = await response.json();

			// Process and deduplicate token data
			const tokenMap = new Map();
			priceData.forEach((item) => {
				if (
					!tokenMap.has(item.currency) ||
					new Date(item.date) >
						new Date(tokenMap.get(item.currency).date)
				) {
					tokenMap.set(item.currency, {
						symbol: item.currency,
						price: item.price,
						date: item.date,
					});
				}
			});

			this.tokens = tokenMap;
			console.log('Loaded tokens:', Array.from(this.tokens.keys()));
		} catch (error) {
			console.error('Error loading token prices:', error);
			throw error;
		}
	}

	setupEventListeners() {
		// Form submission
		document.getElementById('swapForm').addEventListener('submit', (e) => {
			e.preventDefault();
			this.handleSwap();
		});

		// Amount inputs
		document.getElementById('fromAmount').addEventListener('input', (e) => {
			this.fromAmount = parseFloat(e.target.value) || 0;
			this.calculateToAmount();
			this.updateExchangeRate();
			this.validateInputs();
		});

		// Swap direction button
		document
			.getElementById('swapDirectionBtn')
			.addEventListener('click', () => {
				this.swapTokens();
			});

		// Max button
		document.getElementById('fromMaxBtn').addEventListener('click', () => {
			this.setMaxAmount();
		});

		// Token selectors
		document
			.getElementById('fromTokenSelector')
			.addEventListener('click', (e) => {
				e.stopPropagation();
				this.toggleDropdown('fromTokenDropdown');
			});

		document
			.getElementById('toTokenSelector')
			.addEventListener('click', (e) => {
				e.stopPropagation();
				this.toggleDropdown('toTokenDropdown');
			});

		// Close dropdowns when clicking outside
		document.addEventListener('click', () => {
			this.closeAllDropdowns();
		});
	}

	populateTokenDropdowns() {
		const fromDropdown = document.getElementById('fromTokenDropdown');
		const toDropdown = document.getElementById('toTokenDropdown');

		fromDropdown.innerHTML = '';
		toDropdown.innerHTML = '';

		this.tokens.forEach((token, symbol) => {
			// Create separate options for each dropdown to ensure event listeners work
			const fromOption = this.createTokenOption(token, symbol, 'from');
			const toOption = this.createTokenOption(token, symbol, 'to');
			fromDropdown.appendChild(fromOption);
			toDropdown.appendChild(toOption);
		});

		// Set initial selections
		this.selectToken('from', this.fromToken);
		this.selectToken('to', this.toToken);
	}

	createTokenOption(token, symbol, type) {
		const option = document.createElement('div');
		option.className = 'token-option';
		option.dataset.symbol = symbol;

		option.innerHTML = `
      <img src="https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg" 
           alt="${symbol}" class="token-icon" 
           onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNmM2Y0ZjYiLz4KPHRleHQgeD0iMTYiIHk9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjEwIiBmaWxsPSIjNjY2Ij4ke3N5bWJvbC5jaGFyQXQoMCl9PC90ZXh0Pgo8L3N2Zz4K'">
      <span class="token-symbol">${symbol}</span>
      <span class="token-price">$${token.price.toFixed(4)}</span>
    `;

		option.addEventListener('click', (e) => {
			e.stopPropagation();
			const symbol = option.dataset.symbol;
			console.log(`Token option clicked: ${symbol} for ${type} dropdown`);
			this.selectToken(type, symbol);
			this.closeAllDropdowns();
		});

		return option;
	}

	selectToken(type, symbol) {
		if (!this.tokens.has(symbol)) {
			console.log(`Token ${symbol} not found in tokens map`);
			return;
		}

		console.log(`Selecting ${type} token: ${symbol}`);
		const token = this.tokens.get(symbol);

		if (type === 'from') {
			this.fromToken = symbol;
			document.getElementById('fromTokenSymbol').textContent = symbol;
			document.getElementById(
				'fromTokenIcon'
			).src = `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`;
			document.getElementById('fromTokenIcon').onerror =
				"this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNmM2Y0ZjYiLz4KPHRleHQgeD0iMTYiIHk9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjEwIiBmaWxsPSIjNjY2Ij4ke3N5bWJvbC5jaGFyQXQoMCl9PC90ZXh0Pgo8L3N2Zz4K'";
		} else {
			this.toToken = symbol;
			document.getElementById('toTokenSymbol').textContent = symbol;
			document.getElementById(
				'toTokenIcon'
			).src = `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`;
			document.getElementById('toTokenIcon').onerror =
				"this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNmM2Y0ZjYiLz4KPHRleHQgeD0iMTYiIHk9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjEwIiBmaWxsPSIjNjY2Ij4ke3N5bWJvbC5jaGFyQXQoMCl9PC90ZXh0Pgo8L3N2Zz4K'";
		}

		// Update selected state in dropdowns
		this.updateSelectedState(type, symbol);

		// Recalculate amounts if needed
		if (this.fromAmount > 0) {
			this.calculateToAmount();
		}
		this.updateExchangeRate();
		this.validateInputs();
	}

	updateSelectedState(type, symbol) {
		const dropdownId =
			type === 'from' ? 'fromTokenDropdown' : 'toTokenDropdown';
		const dropdown = document.getElementById(dropdownId);

		dropdown.querySelectorAll('.token-option').forEach((option) => {
			option.classList.remove('selected');
			if (option.dataset.symbol === symbol) {
				option.classList.add('selected');
			}
		});
	}

	toggleDropdown(dropdownId) {
		const dropdown = document.getElementById(dropdownId);
		const isActive = dropdown.style.display === 'block';

		this.closeAllDropdowns();

		if (!isActive) {
			dropdown.style.display = 'block';
			dropdown.closest('.token-selector').classList.add('active');
		}
	}

	closeAllDropdowns() {
		document.querySelectorAll('.token-dropdown').forEach((dropdown) => {
			dropdown.style.display = 'none';
		});
		document.querySelectorAll('.token-selector').forEach((selector) => {
			selector.classList.remove('active');
		});
	}

	calculateToAmount() {
		if (
			this.fromAmount <= 0 ||
			!this.tokens.has(this.fromToken) ||
			!this.tokens.has(this.toToken)
		) {
			this.toAmount = 0;
			document.getElementById('toAmount').value = '';
			return;
		}

		const fromTokenPrice = this.tokens.get(this.fromToken).price;
		const toTokenPrice = this.tokens.get(this.toToken).price;

		// Calculate exchange rate
		const exchangeRate = fromTokenPrice / toTokenPrice;
		this.toAmount = this.fromAmount * exchangeRate;

		document.getElementById('toAmount').value = this.toAmount.toFixed(6);
	}

	updateExchangeRate() {
		if (
			!this.tokens.has(this.fromToken) ||
			!this.tokens.has(this.toToken)
		) {
			document.getElementById('exchangeRate').textContent =
				'Select tokens to see rate';
			return;
		}

		const fromTokenPrice = this.tokens.get(this.fromToken).price;
		const toTokenPrice = this.tokens.get(this.toToken).price;
		const rate = fromTokenPrice / toTokenPrice;

		document.getElementById('exchangeRate').textContent = `1 ${
			this.fromToken
		} = ${rate.toFixed(6)} ${this.toToken}`;

		// Calculate price impact (simplified)
		const priceImpact = Math.random() * 0.1; // Simulate small price impact
		document.getElementById(
			'priceImpact'
		).textContent = `${priceImpact.toFixed(2)}%`;
	}

	swapTokens() {
		if (this.fromToken === this.toToken) return;

		const tempToken = this.fromToken;
		const tempAmount = this.fromAmount;

		this.fromToken = this.toToken;
		this.toToken = tempToken;

		this.selectToken('from', this.fromToken);
		this.selectToken('to', this.toToken);

		// Swap amounts
		this.fromAmount = this.toAmount;
		this.toAmount = tempAmount;

		document.getElementById('fromAmount').value = this.fromAmount;
		document.getElementById('toAmount').value = this.toAmount;

		this.updateExchangeRate();
		this.validateInputs();
	}

	setMaxAmount() {
		const balance = parseFloat(
			document.getElementById('fromBalance').textContent
		);
		this.fromAmount = balance;
		document.getElementById('fromAmount').value = balance;
		this.calculateToAmount();
		this.updateExchangeRate();
		this.validateInputs();
	}

	simulateBalances() {
		// Simulate random balances for demo purposes
		const fromBalance = (Math.random() * 10 + 0.1).toFixed(4);
		const toBalance = (Math.random() * 1000 + 10).toFixed(2);

		document.getElementById('fromBalance').textContent = fromBalance;
		document.getElementById('toBalance').textContent = toBalance;
	}

	validateInputs() {
		const fromAmount =
			parseFloat(document.getElementById('fromAmount').value) || 0;
		const fromBalance = parseFloat(
			document.getElementById('fromBalance').textContent
		);
		const submitBtn = document.getElementById('submitBtn');

		let isValid = true;
		let errorMessage = '';

		if (fromAmount <= 0) {
			isValid = false;
			errorMessage = 'Please enter a valid amount';
		} else if (fromAmount > fromBalance) {
			isValid = false;
			errorMessage = 'Insufficient balance';
		} else if (this.fromToken === this.toToken) {
			isValid = false;
			errorMessage = 'Cannot swap the same token';
		}

		submitBtn.disabled = !isValid;

		if (isValid) {
			this.hideError();
		} else {
			this.showError(errorMessage);
		}
	}

	showError(message) {
		const errorElement = document.getElementById('errorMessage');
		const errorText = document.getElementById('errorText');

		errorText.textContent = message;
		errorElement.style.display = 'flex';
	}

	hideError() {
		document.getElementById('errorMessage').style.display = 'none';
	}

	showSuccess() {
		const successElement = document.getElementById('successMessage');
		successElement.style.display = 'flex';

		setTimeout(() => {
			successElement.style.display = 'none';
		}, 3000);
	}

	async handleSwap() {
		if (this.isLoading) return;

		this.isLoading = true;
		const submitBtn = document.getElementById('submitBtn');
		const btnText = submitBtn.querySelector('.btn-text');
		const loadingSpinner = submitBtn.querySelector('.loading-spinner');

		// Store the amounts before resetting
		const swapFromAmount = this.fromAmount;
		const swapToAmount = this.toAmount;

		// Show loading state
		btnText.style.display = 'none';
		loadingSpinner.style.display = 'flex';
		submitBtn.disabled = true;

		try {
			// Simulate API call delay
			await new Promise((resolve) => setTimeout(resolve, 2000));

			// Simulate successful swap
			this.showSuccess();

			// Update balances (simulate the swap) BEFORE resetting form
			const fromBalance = parseFloat(
				document.getElementById('fromBalance').textContent
			);
			const toBalance = parseFloat(
				document.getElementById('toBalance').textContent
			);

			document.getElementById('fromBalance').textContent = (
				fromBalance - swapFromAmount
			).toFixed(4);
			document.getElementById('toBalance').textContent = (
				toBalance + swapToAmount
			).toFixed(6);

			// Reset form AFTER updating balances
			this.fromAmount = 0;
			this.toAmount = 0;
			document.getElementById('fromAmount').value = '';
			document.getElementById('toAmount').value = '';
		} catch (error) {
			console.error('Swap failed:', error);
			this.showError('Swap failed. Please try again.');
		} finally {
			// Hide loading state
			btnText.style.display = 'block';
			loadingSpinner.style.display = 'none';
			submitBtn.disabled = false;
			this.isLoading = false;
		}
	}
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
	new CurrencySwap();
});

// Add some utility functions for better UX
document.addEventListener('DOMContentLoaded', () => {
	// Add smooth scrolling for better UX
	document.documentElement.style.scrollBehavior = 'smooth';

	// Add keyboard shortcuts
	document.addEventListener('keydown', (e) => {
		// Escape key to close dropdowns
		if (e.key === 'Escape') {
			document.querySelectorAll('.token-dropdown').forEach((dropdown) => {
				dropdown.style.display = 'none';
			});
			document.querySelectorAll('.token-selector').forEach((selector) => {
				selector.classList.remove('active');
			});
		}
	});
});
