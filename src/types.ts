/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CostRow {
  id: string;
  category: string;
  originalAmount: number;
  modifiedAmount: number;
  reason: string;
}

export type ChangeReason = '설계변경' | '물가변동' | '기타 계약변경' | '클레임' | '공법변경';

export const DEFAULT_CATEGORIES = [
  '토공사', '기초공사', '철근콘크리트공사', '철골공사',
  '조적공사', '방수공사', '창호공사', '기계설비', '전기설비', '소방공사'
];

export const REASON_OPTIONS: ChangeReason[] = [
  '설계변경', '물가변동', '기타 계약변경', '클레임', '공법변경'
];

export interface AIAnalysisResult {
  tab: string;
  content: string;
  isLoading: boolean;
}
