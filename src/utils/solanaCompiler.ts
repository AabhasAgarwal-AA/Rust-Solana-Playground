export interface CompilationResult {
  success: boolean;
  output?: string;
  error?: string;
  warnings?: string[];
}

export interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  logs?: string[];
}

export const DEFAULT_SOLANA_CODE = `use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
};

// Declare and export the program's entrypoint
entrypoint!(process_instruction);

// Program entrypoint's implementation
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    // Log a message to the blockchain
    msg!("Hello, Solana! 🚀");
    
    // Your program logic goes here...
    msg!("Program ID: {}", program_id);
    msg!("Number of accounts: {}", accounts.len());
    msg!("Instruction data length: {}", instruction_data.len());
    
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_process_instruction() {
        // Add your tests here
        println!("Testing Solana program...");
    }
}`;

// Simulate compilation process
export async function compileSolanaCode(code: string): Promise<CompilationResult> {
  // Simulate compilation delay
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  
  // Basic syntax checks (simplified)
  const hasEntrypoint = code.includes('entrypoint!');
  const hasProcessInstruction = code.includes('process_instruction');
  const hasSolanaProgram = code.includes('solana_program');
  
  // Simulate common errors
  if (!code.trim()) {
    return {
      success: false,
      error: "Error: Empty program. Please write some Solana code."
    };
  }
  
  if (!hasSolanaProgram) {
    return {
      success: false,
      error: "Error: Missing 'use solana_program' import statement."
    };
  }
  
  if (!hasEntrypoint) {
    return {
      success: false,
      error: "Error: Missing entrypoint declaration. Add 'entrypoint!(process_instruction);'"
    };
  }
  
  if (!hasProcessInstruction) {
    return {
      success: false,
      error: "Error: Missing process_instruction function implementation."
    };
  }
  
  // Check for common syntax issues
  const openBraces = (code.match(/{/g) || []).length;
  const closeBraces = (code.match(/}/g) || []).length;
  
  if (openBraces !== closeBraces) {
    return {
      success: false,
      error: "Error: Mismatched braces. Check your code syntax."
    };
  }
  
  // Simulate warnings
  const warnings = [];
  if (!code.includes('#[cfg(test)]')) {
    warnings.push("Warning: Consider adding unit tests for your program.");
  }
  
  return {
    success: true,
    output: "✅ Compilation successful! Program ready for deployment.",
    warnings
  };
}

// Simulate program execution
export async function executeSolanaProgram(code: string): Promise<ExecutionResult> {
  // First compile
  const compilationResult = await compileSolanaCode(code);
  
  if (!compilationResult.success) {
    return {
      success: false,
      error: compilationResult.error
    };
  }
  
  // Simulate execution delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  // Extract log messages from code
  const logMatches = code.match(/msg!\("([^"]+)"/g) || [];
  const logs = logMatches.map(match => {
    const message = match.match(/msg!\("([^"]+)"/)?.[1] || '';
    return `Program log: ${message}`;
  });
  
  // Add some simulated execution info
  logs.push('Program executed successfully');
  logs.push('Compute units consumed: 1,234');
  logs.push('Transaction signature: 5J7XWC...(simulated)');
  
  return {
    success: true,
    output: "Program executed successfully on Solana devnet (simulated)",
    logs
  };
}