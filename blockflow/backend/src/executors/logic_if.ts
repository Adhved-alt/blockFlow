import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";

export const logic_if: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    const leftRaw = config.leftOperand ?? "";
    const rightRaw = config.rightOperand ?? "";
    const operator = config.operator || "=";

    const leftVal = interpolate(String(leftRaw), context);
    const rightVal = interpolate(String(rightRaw), context);

    let passed = false;

    // Numerical conversion attempt
    const leftNum = Number(leftVal);
    const rightNum = Number(rightVal);
    const isBothNumeric = !isNaN(leftNum) && !isNaN(rightNum);

    switch (operator) {
      case "=":
      case "==":
        passed = leftVal === rightVal;
        break;
      case "!=":
        passed = leftVal !== rightVal;
        break;
      case ">":
        passed = isBothNumeric ? leftNum > rightNum : leftVal > rightVal;
        break;
      case "<":
        passed = isBothNumeric ? leftNum < rightNum : leftVal < rightVal;
        break;
      case "contains":
        passed = leftVal.toLowerCase().includes(rightVal.toLowerCase());
        break;
      default:
        passed = false;
        break;
    }

    return {
      output: {
        passed,
        leftOperand: leftVal,
        rightOperand: rightVal,
        operator,
      },
    };
  },
};
