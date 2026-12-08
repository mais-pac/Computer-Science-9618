/* User-supplied topic statistics dashboard. Data, calculations and rendering retained; palette uses site tokens. */
(function () {
'use strict';
const DATA = {"subject": "Computer Science 9618", "title": "Computer Science 9618 — Topic Statistics Dashboard", "compLabels": {"1": "P1 · Theory Fundamentals", "2": "P2 · Programming", "3": "P3 · Practical", "4": "P4 · Programming & Theory"}, "comps": {"1": {"summary": {"total_questions": 270, "total_papers": 33, "marks_split": 2475.0, "marks_full": 2475, "unique_topics": 8, "years": [2021, 2022, 2023, 2024, 2025, 2026], "sessions": 11}, "topics": {"1 Information representation": {"qn": 56, "papers": 33, "mean": 8.7, "median": 8.0, "cv": 0.179, "difficulty": 0.0, "size_s": 2, "size_m": 14, "size_l": 40, "single": 46, "multi": 10, "s": {"marks": 431.5, "ym": {"2021": 94.0, "2022": 73.0, "2023": 60.0, "2024": 65.5, "2025": 78.0, "2026": 61.0}, "pct_m": 17.4, "pct_p": 100.0, "pct_q": 20.7, "rpi": 42.87, "rec": 66.9, "trend": "▶"}, "f": {"marks": 488.0, "ym": {"2021": 94.0, "2022": 82.0, "2023": 73.0, "2024": 74.0, "2025": 104.0, "2026": 61.0}, "pct_m": 19.7, "pct_p": 100.0, "pct_q": 20.7, "rpi": 44.01, "rec": 77.7, "trend": "▶"}}, "5 System Software": {"qn": 35, "papers": 29, "mean": 9.8, "median": 10.0, "cv": 0.295, "difficulty": 1.2, "size_s": 0, "size_m": 5, "size_l": 30, "single": 18, "multi": 17, "s": {"marks": 252.2, "ym": {"2021": 49.0, "2022": 45.5, "2023": 61.5, "2024": 32.5, "2025": 35.7, "2026": 28.0}, "pct_m": 10.2, "pct_p": 87.9, "pct_q": 13.0, "rpi": 34.05, "rec": 34.6, "trend": "▼"}, "f": {"marks": 344.0, "ym": {"2021": 63.0, "2022": 61.0, "2023": 89.0, "2024": 46.0, "2025": 52.0, "2026": 33.0}, "pct_m": 13.9, "pct_p": 87.9, "pct_q": 13.0, "rpi": 35.91, "rec": 46.9, "trend": "▼"}}, "4 Processor Fundamentals": {"qn": 44, "papers": 32, "mean": 9.6, "median": 9.0, "cv": 0.376, "difficulty": 0.3, "size_s": 0, "size_m": 6, "size_l": 38, "single": 30, "multi": 14, "s": {"marks": 351.5, "ym": {"2021": 73.5, "2022": 79.5, "2023": 55.5, "2024": 56.0, "2025": 69.0, "2026": 18.0}, "pct_m": 14.2, "pct_p": 97.0, "pct_q": 16.3, "rpi": 39.45, "rec": 44.7, "trend": "▼"}, "f": {"marks": 421.0, "ym": {"2021": 82.0, "2022": 93.0, "2023": 78.0, "2024": 70.0, "2025": 80.0, "2026": 18.0}, "pct_m": 17.0, "pct_p": 97.0, "pct_q": 16.3, "rpi": 40.86, "rec": 53.0, "trend": "▼"}}, "2 Communication": {"qn": 26, "papers": 24, "mean": 11.5, "median": 11.0, "cv": 0.383, "difficulty": 3.1, "size_s": 0, "size_m": 3, "size_l": 23, "single": 18, "multi": 8, "s": {"marks": 245.8, "ym": {"2021": 50.0, "2022": 37.0, "2023": 59.0, "2024": 41.0, "2025": 45.8, "2026": 13.0}, "pct_m": 9.9, "pct_p": 72.7, "pct_q": 9.6, "rpi": 28.71, "rec": 33.0, "trend": "▼"}, "f": {"marks": 300.0, "ym": {"2021": 54.0, "2022": 37.0, "2023": 71.0, "2024": 49.0, "2025": 76.0, "2026": 13.0}, "pct_m": 12.1, "pct_p": 72.7, "pct_q": 9.6, "rpi": 29.8, "rec": 44.9, "trend": "▶"}}, "3 Hardware": {"qn": 70, "papers": 33, "mean": 7.3, "median": 6.0, "cv": 0.39, "difficulty": 0.0, "size_s": 11, "size_m": 32, "size_l": 27, "single": 56, "multi": 14, "s": {"marks": 428.3, "ym": {"2021": 56.5, "2022": 69.0, "2023": 99.5, "2024": 106.0, "2025": 66.3, "2026": 31.0}, "pct_m": 17.3, "pct_p": 100.0, "pct_q": 25.9, "rpi": 43.84, "rec": 63.4, "trend": "▼"}, "f": {"marks": 508.0, "ym": {"2021": 69.0, "2022": 78.0, "2023": 111.0, "2024": 131.0, "2025": 88.0, "2026": 31.0}, "pct_m": 20.5, "pct_p": 100.0, "pct_q": 25.9, "rpi": 45.45, "rec": 76.1, "trend": "▼"}}, "6 Security, privacy and data integrity": {"qn": 29, "papers": 22, "mean": 8.7, "median": 9.0, "cv": 0.346, "difficulty": 2.9, "size_s": 4, "size_m": 6, "size_l": 19, "single": 19, "multi": 10, "s": {"marks": 187.8, "ym": {"2021": 31.0, "2022": 51.0, "2023": 31.5, "2024": 27.0, "2025": 29.3, "2026": 18.0}, "pct_m": 7.6, "pct_p": 66.7, "pct_q": 10.7, "rpi": 25.94, "rec": 24.5, "trend": "▼"}, "f": {"marks": 251.0, "ym": {"2021": 31.0, "2022": 65.0, "2023": 49.0, "2024": 40.0, "2025": 48.0, "2026": 18.0}, "pct_m": 10.1, "pct_p": 66.7, "pct_q": 10.7, "rpi": 27.22, "rec": 34.5, "trend": "▼"}}, "8 Databases": {"qn": 33, "papers": 33, "mean": 14.5, "median": 15.0, "cv": 0.179, "difficulty": 0.0, "size_s": 0, "size_m": 0, "size_l": 33, "single": 30, "multi": 3, "s": {"marks": 450.0, "ym": {"2021": 73.0, "2022": 79.5, "2023": 72.5, "2024": 88.0, "2025": 86.0, "2026": 51.0}, "pct_m": 18.2, "pct_p": 100.0, "pct_q": 12.2, "rpi": 41.54, "rec": 71.1, "trend": "▶"}, "f": {"marks": 477.0, "ym": {"2021": 73.0, "2022": 89.0, "2023": 90.0, "2024": 88.0, "2025": 86.0, "2026": 51.0}, "pct_m": 19.3, "pct_p": 100.0, "pct_q": 12.2, "rpi": 42.08, "rec": 72.8, "trend": "▶"}}, "7 Ethics and Ownership": {"qn": 22, "papers": 19, "mean": 8.7, "median": 9.0, "cv": 0.638, "difficulty": 3.7, "size_s": 2, "size_m": 7, "size_l": 13, "single": 11, "multi": 11, "s": {"marks": 127.8, "ym": {"2021": 23.0, "2022": 15.5, "2023": 10.5, "2024": 34.0, "2025": 39.8, "2026": 5.0}, "pct_m": 5.2, "pct_p": 57.6, "pct_q": 8.1, "rpi": 21.48, "rec": 21.8, "trend": "▶"}, "f": {"marks": 191.0, "ym": {"2021": 37.0, "2022": 20.0, "2023": 15.0, "2024": 45.0, "2025": 64.0, "2026": 10.0}, "pct_m": 7.7, "pct_p": 57.6, "pct_q": 8.1, "rpi": 22.76, "rec": 33.7, "trend": "▲"}}}, "pareto": {"s": [{"topic": "8 Databases", "marks": 450.0, "cum": 18.2}, {"topic": "1 Information representation", "marks": 431.5, "cum": 35.6}, {"topic": "3 Hardware", "marks": 428.3, "cum": 52.9}, {"topic": "4 Processor Fundamentals", "marks": 351.5, "cum": 67.1}, {"topic": "5 System Software", "marks": 252.2, "cum": 77.3}, {"topic": "2 Communication", "marks": 245.8, "cum": 87.2}, {"topic": "6 Security, privacy and data integrity", "marks": 187.8, "cum": 94.8}, {"topic": "7 Ethics and Ownership", "marks": 127.8, "cum": 100.0}], "f": [{"topic": "3 Hardware", "marks": 508.0, "cum": 20.5}, {"topic": "1 Information representation", "marks": 488.0, "cum": 40.2}, {"topic": "8 Databases", "marks": 477.0, "cum": 59.5}, {"topic": "4 Processor Fundamentals", "marks": 421.0, "cum": 76.5}, {"topic": "5 System Software", "marks": 344.0, "cum": 90.4}, {"topic": "2 Communication", "marks": 300.0, "cum": 102.5}, {"topic": "6 Security, privacy and data integrity", "marks": 251.0, "cum": 112.7}, {"topic": "7 Ethics and Ownership", "marks": 191.0, "cum": 120.4}]}, "cooccurrence": [{"a": "3 Hardware", "b": "4 Processor Fundamentals", "count": 7}, {"a": "5 System Software", "b": "7 Ethics and Ownership", "count": 7}, {"a": "4 Processor Fundamentals", "b": "5 System Software", "count": 4}, {"a": "6 Security, privacy and data integrity", "b": "8 Databases", "count": 3}, {"a": "1 Information representation", "b": "4 Processor Fundamentals", "count": 3}, {"a": "2 Communication", "b": "6 Security, privacy and data integrity", "count": 3}, {"a": "2 Communication", "b": "3 Hardware", "count": 3}, {"a": "3 Hardware", "b": "5 System Software", "count": 3}, {"a": "1 Information representation", "b": "5 System Software", "count": 2}, {"a": "3 Hardware", "b": "7 Ethics and Ownership", "count": 2}, {"a": "1 Information representation", "b": "2 Communication", "count": 2}, {"a": "1 Information representation", "b": "6 Security, privacy and data integrity", "count": 2}, {"a": "5 System Software", "b": "6 Security, privacy and data integrity", "count": 2}, {"a": "6 Security, privacy and data integrity", "b": "7 Ethics and Ownership", "count": 2}, {"a": "2 Communication", "b": "8 Databases", "count": 1}, {"a": "2 Communication", "b": "5 System Software", "count": 1}, {"a": "1 Information representation", "b": "7 Ethics and Ownership", "count": 1}], "heatmap": {"years": [2021, 2022, 2023, 2024, 2025, 2026], "topics": ["1 Information representation", "2 Communication", "3 Hardware", "4 Processor Fundamentals", "5 System Software", "6 Security, privacy and data integrity", "7 Ethics and Ownership", "8 Databases"], "s": {"1 Information representation": [94.0, 73.0, 60.0, 65.5, 78.0, 61.0], "2 Communication": [50.0, 37.0, 59.0, 41.0, 45.8, 13.0], "3 Hardware": [56.5, 69.0, 99.5, 106.0, 66.3, 31.0], "4 Processor Fundamentals": [73.5, 79.5, 55.5, 56.0, 69.0, 18.0], "5 System Software": [49.0, 45.5, 61.5, 32.5, 35.7, 28.0], "6 Security, privacy and data integrity": [31.0, 51.0, 31.5, 27.0, 29.3, 18.0], "7 Ethics and Ownership": [23.0, 15.5, 10.5, 34.0, 39.8, 5.0], "8 Databases": [73.0, 79.5, 72.5, 88.0, 86.0, 51.0]}, "f": {"1 Information representation": [94.0, 82.0, 73.0, 74.0, 104.0, 61.0], "2 Communication": [54.0, 37.0, 71.0, 49.0, 76.0, 13.0], "3 Hardware": [69.0, 78.0, 111.0, 131.0, 88.0, 31.0], "4 Processor Fundamentals": [82.0, 93.0, 78.0, 70.0, 80.0, 18.0], "5 System Software": [63.0, 61.0, 89.0, 46.0, 52.0, 33.0], "6 Security, privacy and data integrity": [31.0, 65.0, 49.0, 40.0, 48.0, 18.0], "7 Ethics and Ownership": [37.0, 20.0, 15.0, 45.0, 64.0, 10.0], "8 Databases": [73.0, 89.0, 90.0, 88.0, 86.0, 51.0]}}, "decisions": {"s": {"high_yield": [{"topic": "8 Databases", "pct_m": 18.2, "pap": 100}, {"topic": "1 Information representation", "pct_m": 17.4, "pap": 100}, {"topic": "3 Hardware", "pct_m": 17.3, "pap": 100}, {"topic": "4 Processor Fundamentals", "pct_m": 14.2, "pap": 97}, {"topic": "5 System Software", "pct_m": 10.2, "pap": 88}, {"topic": "2 Communication", "pct_m": 9.9, "pap": 73}, {"topic": "6 Security, privacy and data integrity", "pct_m": 7.6, "pap": 67}], "quick_wins": [{"topic": "3 Hardware", "qn": 70, "mean": 7.3}], "traps": [], "qw_threshold": 8.0}, "f": {"high_yield": [{"topic": "3 Hardware", "pct_m": 20.5, "pap": 100}, {"topic": "1 Information representation", "pct_m": 19.7, "pap": 100}, {"topic": "8 Databases", "pct_m": 19.3, "pap": 100}, {"topic": "4 Processor Fundamentals", "pct_m": 17.0, "pap": 97}, {"topic": "5 System Software", "pct_m": 13.9, "pap": 88}, {"topic": "2 Communication", "pct_m": 12.1, "pap": 73}, {"topic": "6 Security, privacy and data integrity", "pct_m": 10.1, "pap": 67}], "quick_wins": [{"topic": "3 Hardware", "qn": 70, "mean": 7.3}], "traps": [], "qw_threshold": 8.0}}, "scatter": {"s": [{"topic": "1 Information representation", "x": 56, "y": 8.7, "r": 15}, {"topic": "5 System Software", "x": 35, "y": 9.8, "r": 15}, {"topic": "4 Processor Fundamentals", "x": 44, "y": 9.6, "r": 15}, {"topic": "2 Communication", "x": 26, "y": 11.5, "r": 15}, {"topic": "3 Hardware", "x": 70, "y": 7.3, "r": 15}, {"topic": "6 Security, privacy and data integrity", "x": 29, "y": 8.7, "r": 15}, {"topic": "8 Databases", "x": 33, "y": 14.5, "r": 15}, {"topic": "7 Ethics and Ownership", "x": 22, "y": 8.7, "r": 13}], "f": [{"topic": "1 Information representation", "x": 56, "y": 8.7, "r": 15}, {"topic": "5 System Software", "x": 35, "y": 9.8, "r": 15}, {"topic": "4 Processor Fundamentals", "x": 44, "y": 9.6, "r": 15}, {"topic": "2 Communication", "x": 26, "y": 11.5, "r": 15}, {"topic": "3 Hardware", "x": 70, "y": 7.3, "r": 15}, {"topic": "6 Security, privacy and data integrity", "x": 29, "y": 8.7, "r": 15}, {"topic": "8 Databases", "x": 33, "y": 14.5, "r": 15}, {"topic": "7 Ethics and Ownership", "x": 22, "y": 8.7, "r": 15}]}, "size_profile": {"topics": ["3 Hardware", "1 Information representation", "4 Processor Fundamentals", "5 System Software", "8 Databases", "6 Security, privacy and data integrity", "2 Communication", "7 Ethics and Ownership"], "s": [11, 2, 0, 0, 0, 4, 0, 2], "m": [32, 14, 6, 5, 0, 6, 3, 7], "l": [27, 40, 38, 30, 33, 19, 23, 13]}, "diff_cov": {"tagged": 244, "total": 270, "by_tag": {"Hard": {"n": 80, "marks": 1107, "mean": 13.8}, "Easy": {"n": 89, "marks": 452, "mean": 5.1}, "Medium": {"n": 75, "marks": 651, "mean": 8.7}}}}, "2": {"summary": {"total_questions": 251, "total_papers": 33, "marks_split": 2475.0, "marks_full": 2475, "unique_topics": 4, "years": [2021, 2022, 2023, 2024, 2025, 2026], "sessions": 11}, "topics": {"11 Programming": {"qn": 160, "papers": 33, "mean": 10.8, "median": 10.0, "cv": 0.301, "difficulty": 0.0, "size_s": 2, "size_m": 26, "size_l": 132, "single": 72, "multi": 88, "s": {"marks": 1232.3, "ym": {"2021": 176.2, "2022": 195.7, "2023": 288.0, "2024": 247.5, "2025": 216.5, "2026": 108.5}, "pct_m": 49.8, "pct_p": 100.0, "pct_q": 63.7, "rpi": 67.64, "rec": 186.6, "trend": "▼"}, "f": {"marks": 1728.0, "ym": {"2021": 327.0, "2022": 322.0, "2023": 338.0, "2024": 311.0, "2025": 303.0, "2026": 127.0}, "pct_m": 69.8, "pct_p": 100.0, "pct_q": 63.7, "rpi": 77.66, "rec": 237.7, "trend": "▼"}}, "10 Data Types and Structures": {"qn": 67, "papers": 32, "mean": 11.5, "median": 10.0, "cv": 0.323, "difficulty": 0.3, "size_s": 0, "size_m": 8, "size_l": 59, "single": 26, "multi": 41, "s": {"marks": 507.3, "ym": {"2021": 122.2, "2022": 113.2, "2023": 67.5, "2024": 72.0, "2025": 80.0, "2026": 52.5}, "pct_m": 20.5, "pct_p": 97.0, "pct_q": 26.7, "rpi": 44.68, "rec": 66.2, "trend": "▼"}, "f": {"marks": 771.0, "ym": {"2021": 190.0, "2022": 177.0, "2023": 99.0, "2024": 101.0, "2025": 133.0, "2026": 71.0}, "pct_m": 31.2, "pct_p": 97.0, "pct_q": 26.7, "rpi": 50.01, "rec": 98.4, "trend": "▼"}}, "9 Algorithm Design and Problem-solving": {"qn": 87, "papers": 32, "mean": 8.5, "median": 8.0, "cv": 0.319, "difficulty": 0.3, "size_s": 1, "size_m": 25, "size_l": 61, "single": 40, "multi": 47, "s": {"marks": 518.3, "ym": {"2021": 116.2, "2022": 90.2, "2023": 67.5, "2024": 87.0, "2025": 113.5, "2026": 44.0}, "pct_m": 20.9, "pct_p": 97.0, "pct_q": 34.7, "rpi": 46.49, "rec": 75.8, "trend": "▶"}, "f": {"marks": 742.0, "ym": {"2021": 195.0, "2022": 149.0, "2023": 92.0, "2024": 110.0, "2025": 152.0, "2026": 44.0}, "pct_m": 30.0, "pct_p": 97.0, "pct_q": 34.7, "rpi": 51.01, "rec": 94.4, "trend": "▼"}}, "12 Software Development": {"qn": 36, "papers": 24, "mean": 8.6, "median": 8.5, "cv": 0.311, "difficulty": 2.3, "size_s": 0, "size_m": 8, "size_l": 28, "single": 16, "multi": 20, "s": {"marks": 217.0, "ym": {"2021": 35.5, "2022": 51.0, "2023": 27.0, "2024": 43.5, "2025": 40.0, "2026": 20.0}, "pct_m": 8.8, "pct_p": 72.7, "pct_q": 14.3, "rpi": 29.07, "rec": 31.4, "trend": "▼"}, "f": {"marks": 310.0, "ym": {"2021": 57.0, "2022": 85.0, "2023": 44.0, "2024": 55.0, "2025": 49.0, "2026": 20.0}, "pct_m": 12.5, "pct_p": 72.7, "pct_q": 14.3, "rpi": 30.95, "rec": 38.1, "trend": "▼"}}}, "pareto": {"s": [{"topic": "11 Programming", "marks": 1232.3, "cum": 49.8}, {"topic": "9 Algorithm Design and Problem-solving", "marks": 518.3, "cum": 70.7}, {"topic": "10 Data Types and Structures", "marks": 507.3, "cum": 91.2}, {"topic": "12 Software Development", "marks": 217.0, "cum": 100.0}], "f": [{"topic": "11 Programming", "marks": 1728.0, "cum": 69.8}, {"topic": "10 Data Types and Structures", "marks": 771.0, "cum": 101.0}, {"topic": "9 Algorithm Design and Problem-solving", "marks": 742.0, "cum": 130.9}, {"topic": "12 Software Development", "marks": 310.0, "cum": 143.5}]}, "cooccurrence": [{"a": "11 Programming", "b": "9 Algorithm Design and Problem-solving", "count": 39}, {"a": "10 Data Types and Structures", "b": "11 Programming", "count": 35}, {"a": "11 Programming", "b": "12 Software Development", "count": 16}, {"a": "10 Data Types and Structures", "b": "9 Algorithm Design and Problem-solving", "count": 7}, {"a": "12 Software Development", "b": "9 Algorithm Design and Problem-solving", "count": 3}, {"a": "10 Data Types and Structures", "b": "12 Software Development", "count": 1}], "heatmap": {"years": [2021, 2022, 2023, 2024, 2025, 2026], "topics": ["10 Data Types and Structures", "11 Programming", "12 Software Development", "9 Algorithm Design and Problem-solving"], "s": {"10 Data Types and Structures": [122.2, 113.2, 67.5, 72.0, 80.0, 52.5], "11 Programming": [176.2, 195.7, 288.0, 247.5, 216.5, 108.5], "12 Software Development": [35.5, 51.0, 27.0, 43.5, 40.0, 20.0], "9 Algorithm Design and Problem-solving": [116.2, 90.2, 67.5, 87.0, 113.5, 44.0]}, "f": {"10 Data Types and Structures": [190.0, 177.0, 99.0, 101.0, 133.0, 71.0], "11 Programming": [327.0, 322.0, 338.0, 311.0, 303.0, 127.0], "12 Software Development": [57.0, 85.0, 44.0, 55.0, 49.0, 20.0], "9 Algorithm Design and Problem-solving": [195.0, 149.0, 92.0, 110.0, 152.0, 44.0]}}, "decisions": {"s": {"high_yield": [{"topic": "11 Programming", "pct_m": 49.8, "pap": 100}, {"topic": "9 Algorithm Design and Problem-solving", "pct_m": 20.9, "pap": 97}, {"topic": "10 Data Types and Structures", "pct_m": 20.5, "pap": 97}, {"topic": "12 Software Development", "pct_m": 8.8, "pap": 73}], "quick_wins": [], "traps": [], "qw_threshold": 8.0}, "f": {"high_yield": [{"topic": "11 Programming", "pct_m": 69.8, "pap": 100}, {"topic": "10 Data Types and Structures", "pct_m": 31.2, "pap": 97}, {"topic": "9 Algorithm Design and Problem-solving", "pct_m": 30.0, "pap": 97}, {"topic": "12 Software Development", "pct_m": 12.5, "pap": 73}], "quick_wins": [], "traps": [], "qw_threshold": 8.0}}, "scatter": {"s": [{"topic": "11 Programming", "x": 160, "y": 10.8, "r": 15}, {"topic": "10 Data Types and Structures", "x": 67, "y": 11.5, "r": 15}, {"topic": "9 Algorithm Design and Problem-solving", "x": 87, "y": 8.5, "r": 15}, {"topic": "12 Software Development", "x": 36, "y": 8.6, "r": 15}], "f": [{"topic": "11 Programming", "x": 160, "y": 10.8, "r": 15}, {"topic": "10 Data Types and Structures", "x": 67, "y": 11.5, "r": 15}, {"topic": "9 Algorithm Design and Problem-solving", "x": 87, "y": 8.5, "r": 15}, {"topic": "12 Software Development", "x": 36, "y": 8.6, "r": 15}]}, "size_profile": {"topics": ["11 Programming", "9 Algorithm Design and Problem-solving", "10 Data Types and Structures", "12 Software Development"], "s": [2, 1, 0, 0], "m": [26, 25, 8, 8], "l": [132, 61, 59, 28]}, "diff_cov": {"tagged": 215, "total": 251, "by_tag": {"Medium": {"n": 76, "marks": 788, "mean": 10.4}, "Easy": {"n": 87, "marks": 603, "mean": 6.9}, "Hard": {"n": 52, "marks": 768, "mean": 14.8}}}}, "3": {"summary": {"total_questions": 353, "total_papers": 32, "marks_split": 2400.0, "marks_full": 2400, "unique_topics": 8, "years": [2021, 2022, 2023, 2024, 2025, 2026], "sessions": 11}, "topics": {"13 Data Representation": {"qn": 80, "papers": 32, "mean": 6.5, "median": 6.0, "cv": 0.252, "difficulty": 0.0, "size_s": 1, "size_m": 52, "size_l": 27, "single": 77, "multi": 3, "s": {"marks": 505.5, "ym": {"2021": 100.0, "2022": 75.0, "2023": 99.5, "2024": 106.0, "2025": 74.0, "2026": 51.0}, "pct_m": 21.1, "pct_p": 100.0, "pct_q": 22.7, "rpi": 45.06, "rec": 73.8, "trend": "▼"}, "f": {"marks": 518.0, "ym": {"2021": 100.0, "2022": 75.0, "2023": 112.0, "2024": 106.0, "2025": 74.0, "2026": 51.0}, "pct_m": 21.6, "pct_p": 100.0, "pct_q": 22.7, "rpi": 45.32, "rec": 75.0, "trend": "▼"}}, "16 System Software": {"qn": 57, "papers": 32, "mean": 7.1, "median": 8.0, "cv": 0.373, "difficulty": 0.0, "size_s": 2, "size_m": 20, "size_l": 35, "single": 39, "multi": 18, "s": {"marks": 336.5, "ym": {"2021": 53.0, "2022": 69.0, "2023": 52.5, "2024": 67.5, "2025": 76.5, "2026": 18.0}, "pct_m": 14.0, "pct_p": 100.0, "pct_q": 16.1, "rpi": 40.24, "rec": 48.9, "trend": "▼"}, "f": {"marks": 407.0, "ym": {"2021": 65.0, "2022": 72.0, "2023": 65.0, "2024": 89.0, "2025": 89.0, "2026": 27.0}, "pct_m": 17.0, "pct_p": 100.0, "pct_q": 16.1, "rpi": 41.71, "rec": 61.8, "trend": "▼"}}, "19 Computational thinking and Problem-solving": {"qn": 61, "papers": 30, "mean": 8.5, "median": 9.0, "cv": 0.335, "difficulty": 0.5, "size_s": 3, "size_m": 7, "size_l": 51, "single": 35, "multi": 26, "s": {"marks": 412.5, "ym": {"2021": 84.0, "2022": 44.0, "2023": 99.5, "2024": 73.5, "2025": 71.5, "2026": 40.0}, "pct_m": 17.2, "pct_p": 93.8, "pct_q": 17.3, "rpi": 40.17, "rec": 62.1, "trend": "▼"}, "f": {"marks": 516.0, "ym": {"2021": 118.0, "2022": 47.0, "2023": 115.0, "2024": 87.0, "2025": 87.0, "2026": 62.0}, "pct_m": 21.5, "pct_p": 93.8, "pct_q": 17.3, "rpi": 42.33, "rec": 79.8, "trend": "▶"}}, "18 Artificial Intelligence (AI)": {"qn": 24, "papers": 24, "mean": 6.1, "median": 6.0, "cv": 0.375, "difficulty": 1.5, "size_s": 3, "size_m": 13, "size_l": 8, "single": 15, "multi": 9, "s": {"marks": 110.5, "ym": {"2021": 22.0, "2022": 12.0, "2023": 23.0, "2024": 9.0, "2025": 27.0, "2026": 17.5}, "pct_m": 4.6, "pct_p": 75.0, "pct_q": 6.8, "rpi": 26.16, "rec": 19.2, "trend": "▲"}, "f": {"marks": 147.0, "ym": {"2021": 44.0, "2022": 12.0, "2023": 26.0, "2024": 9.0, "2025": 30.0, "2026": 26.0}, "pct_m": 6.1, "pct_p": 75.0, "pct_q": 6.8, "rpi": 26.92, "rec": 23.8, "trend": "▲"}}, "14 Communication and internet technologies": {"qn": 38, "papers": 32, "mean": 5.8, "median": 6.0, "cv": 0.442, "difficulty": 0.0, "size_s": 1, "size_m": 26, "size_l": 11, "single": 38, "multi": 0, "s": {"marks": 221.0, "ym": {"2021": 28.0, "2022": 40.0, "2023": 33.0, "2024": 51.0, "2025": 57.0, "2026": 12.0}, "pct_m": 9.2, "pct_p": 100.0, "pct_q": 10.8, "rpi": 36.76, "rec": 35.4, "trend": "▶"}, "f": {"marks": 221.0, "ym": {"2021": 28.0, "2022": 40.0, "2023": 33.0, "2024": 51.0, "2025": 57.0, "2026": 12.0}, "pct_m": 9.2, "pct_p": 100.0, "pct_q": 10.8, "rpi": 36.76, "rec": 35.4, "trend": "▶"}}, "15 Hardware and Virtual Machines": {"qn": 53, "papers": 32, "mean": 6.9, "median": 7.0, "cv": 0.315, "difficulty": 0.0, "size_s": 2, "size_m": 22, "size_l": 29, "single": 51, "multi": 2, "s": {"marks": 358.0, "ym": {"2021": 44.0, "2022": 75.0, "2023": 65.0, "2024": 86.0, "2025": 50.0, "2026": 38.0}, "pct_m": 14.9, "pct_p": 100.0, "pct_q": 15.0, "rpi": 40.46, "rec": 53.9, "trend": "▼"}, "f": {"marks": 366.0, "ym": {"2021": 44.0, "2022": 75.0, "2023": 65.0, "2024": 94.0, "2025": 50.0, "2026": 38.0}, "pct_m": 15.2, "pct_p": 100.0, "pct_q": 15.0, "rpi": 40.63, "rec": 55.5, "trend": "▼"}}, "20 Further Programming": {"qn": 48, "papers": 32, "mean": 7.0, "median": 8.0, "cv": 0.422, "difficulty": 0.0, "size_s": 1, "size_m": 18, "size_l": 29, "single": 44, "multi": 4, "s": {"marks": 320.0, "ym": {"2021": 32.0, "2022": 87.0, "2023": 60.5, "2024": 43.0, "2025": 68.0, "2026": 29.5}, "pct_m": 13.3, "pct_p": 100.0, "pct_q": 13.6, "rpi": 39.39, "rec": 46.8, "trend": "▶"}, "f": {"marks": 337.0, "ym": {"2021": 32.0, "2022": 87.0, "2023": 73.0, "2024": 43.0, "2025": 68.0, "2026": 34.0}, "pct_m": 14.0, "pct_p": 100.0, "pct_q": 13.6, "rpi": 39.74, "rec": 49.9, "trend": "▶"}}, "17 Security": {"qn": 23, "papers": 23, "mean": 5.9, "median": 6.0, "cv": 0.588, "difficulty": 1.7, "size_s": 0, "size_m": 17, "size_l": 6, "single": 23, "multi": 0, "s": {"marks": 136.0, "ym": {"2021": 12.0, "2022": 48.0, "2023": 17.0, "2024": 14.0, "2025": 26.0, "2026": 19.0}, "pct_m": 5.7, "pct_p": 71.9, "pct_q": 6.5, "rpi": 25.7, "rec": 19.9, "trend": "▶"}, "f": {"marks": 136.0, "ym": {"2021": 12.0, "2022": 48.0, "2023": 17.0, "2024": 14.0, "2025": 26.0, "2026": 19.0}, "pct_m": 5.7, "pct_p": 71.9, "pct_q": 6.5, "rpi": 25.7, "rec": 19.9, "trend": "▶"}}}, "pareto": {"s": [{"topic": "13 Data Representation", "marks": 505.5, "cum": 21.1}, {"topic": "19 Computational thinking and Problem-solving", "marks": 412.5, "cum": 38.2}, {"topic": "15 Hardware and Virtual Machines", "marks": 358.0, "cum": 53.2}, {"topic": "16 System Software", "marks": 336.5, "cum": 67.2}, {"topic": "20 Further Programming", "marks": 320.0, "cum": 80.5}, {"topic": "14 Communication and internet technologies", "marks": 221.0, "cum": 89.7}, {"topic": "17 Security", "marks": 136.0, "cum": 95.4}, {"topic": "18 Artificial Intelligence (AI)", "marks": 110.5, "cum": 100.0}], "f": [{"topic": "13 Data Representation", "marks": 518.0, "cum": 21.6}, {"topic": "19 Computational thinking and Problem-solving", "marks": 516.0, "cum": 43.1}, {"topic": "16 System Software", "marks": 407.0, "cum": 60.0}, {"topic": "15 Hardware and Virtual Machines", "marks": 366.0, "cum": 75.3}, {"topic": "20 Further Programming", "marks": 337.0, "cum": 89.3}, {"topic": "14 Communication and internet technologies", "marks": 221.0, "cum": 98.5}, {"topic": "18 Artificial Intelligence (AI)", "marks": 147.0, "cum": 104.7}, {"topic": "17 Security", "marks": 136.0, "cum": 110.3}]}, "cooccurrence": [{"a": "16 System Software", "b": "19 Computational thinking and Problem-solving", "count": 16}, {"a": "18 Artificial Intelligence (AI)", "b": "19 Computational thinking and Problem-solving", "count": 9}, {"a": "13 Data Representation", "b": "20 Further Programming", "count": 3}, {"a": "15 Hardware and Virtual Machines", "b": "16 System Software", "count": 2}, {"a": "19 Computational thinking and Problem-solving", "b": "20 Further Programming", "count": 1}], "heatmap": {"years": [2021, 2022, 2023, 2024, 2025, 2026], "topics": ["13 Data Representation", "14 Communication and internet technologies", "15 Hardware and Virtual Machines", "16 System Software", "17 Security", "18 Artificial Intelligence (AI)", "19 Computational thinking and Problem-solving", "20 Further Programming"], "s": {"13 Data Representation": [100.0, 75.0, 99.5, 106.0, 74.0, 51.0], "14 Communication and internet technologies": [28.0, 40.0, 33.0, 51.0, 57.0, 12.0], "15 Hardware and Virtual Machines": [44.0, 75.0, 65.0, 86.0, 50.0, 38.0], "16 System Software": [53.0, 69.0, 52.5, 67.5, 76.5, 18.0], "17 Security": [12.0, 48.0, 17.0, 14.0, 26.0, 19.0], "18 Artificial Intelligence (AI)": [22.0, 12.0, 23.0, 9.0, 27.0, 17.5], "19 Computational thinking and Problem-solving": [84.0, 44.0, 99.5, 73.5, 71.5, 40.0], "20 Further Programming": [32.0, 87.0, 60.5, 43.0, 68.0, 29.5]}, "f": {"13 Data Representation": [100.0, 75.0, 112.0, 106.0, 74.0, 51.0], "14 Communication and internet technologies": [28.0, 40.0, 33.0, 51.0, 57.0, 12.0], "15 Hardware and Virtual Machines": [44.0, 75.0, 65.0, 94.0, 50.0, 38.0], "16 System Software": [65.0, 72.0, 65.0, 89.0, 89.0, 27.0], "17 Security": [12.0, 48.0, 17.0, 14.0, 26.0, 19.0], "18 Artificial Intelligence (AI)": [44.0, 12.0, 26.0, 9.0, 30.0, 26.0], "19 Computational thinking and Problem-solving": [118.0, 47.0, 115.0, 87.0, 87.0, 62.0], "20 Further Programming": [32.0, 87.0, 73.0, 43.0, 68.0, 34.0]}}, "decisions": {"s": {"high_yield": [{"topic": "13 Data Representation", "pct_m": 21.1, "pap": 100}, {"topic": "19 Computational thinking and Problem-solving", "pct_m": 17.2, "pap": 94}, {"topic": "15 Hardware and Virtual Machines", "pct_m": 14.9, "pap": 100}, {"topic": "16 System Software", "pct_m": 14.0, "pap": 100}, {"topic": "20 Further Programming", "pct_m": 13.3, "pap": 100}, {"topic": "14 Communication and internet technologies", "pct_m": 9.2, "pap": 100}, {"topic": "17 Security", "pct_m": 5.7, "pap": 72}, {"topic": "18 Artificial Intelligence (AI)", "pct_m": 4.6, "pap": 75}], "quick_wins": [{"topic": "13 Data Representation", "qn": 80, "mean": 6.5}, {"topic": "14 Communication and internet technologies", "qn": 38, "mean": 5.8}, {"topic": "18 Artificial Intelligence (AI)", "qn": 24, "mean": 6.1}, {"topic": "17 Security", "qn": 23, "mean": 5.9}], "traps": [], "qw_threshold": 6.5}, "f": {"high_yield": [{"topic": "13 Data Representation", "pct_m": 21.6, "pap": 100}, {"topic": "19 Computational thinking and Problem-solving", "pct_m": 21.5, "pap": 94}, {"topic": "16 System Software", "pct_m": 17.0, "pap": 100}, {"topic": "15 Hardware and Virtual Machines", "pct_m": 15.2, "pap": 100}, {"topic": "20 Further Programming", "pct_m": 14.0, "pap": 100}, {"topic": "14 Communication and internet technologies", "pct_m": 9.2, "pap": 100}, {"topic": "18 Artificial Intelligence (AI)", "pct_m": 6.1, "pap": 75}, {"topic": "17 Security", "pct_m": 5.7, "pap": 72}], "quick_wins": [{"topic": "13 Data Representation", "qn": 80, "mean": 6.5}, {"topic": "14 Communication and internet technologies", "qn": 38, "mean": 5.8}, {"topic": "18 Artificial Intelligence (AI)", "qn": 24, "mean": 6.1}, {"topic": "17 Security", "qn": 23, "mean": 5.9}], "traps": [], "qw_threshold": 6.5}}, "scatter": {"s": [{"topic": "13 Data Representation", "x": 80, "y": 6.5, "r": 15}, {"topic": "16 System Software", "x": 57, "y": 7.1, "r": 15}, {"topic": "19 Computational thinking and Problem-solving", "x": 61, "y": 8.5, "r": 15}, {"topic": "18 Artificial Intelligence (AI)", "x": 24, "y": 6.1, "r": 11}, {"topic": "14 Communication and internet technologies", "x": 38, "y": 5.8, "r": 15}, {"topic": "15 Hardware and Virtual Machines", "x": 53, "y": 6.9, "r": 15}, {"topic": "20 Further Programming", "x": 48, "y": 7.0, "r": 15}, {"topic": "17 Security", "x": 23, "y": 5.9, "r": 14}], "f": [{"topic": "13 Data Representation", "x": 80, "y": 6.5, "r": 15}, {"topic": "16 System Software", "x": 57, "y": 7.1, "r": 15}, {"topic": "19 Computational thinking and Problem-solving", "x": 61, "y": 8.5, "r": 15}, {"topic": "18 Artificial Intelligence (AI)", "x": 24, "y": 6.1, "r": 15}, {"topic": "14 Communication and internet technologies", "x": 38, "y": 5.8, "r": 15}, {"topic": "15 Hardware and Virtual Machines", "x": 53, "y": 6.9, "r": 15}, {"topic": "20 Further Programming", "x": 48, "y": 7.0, "r": 15}, {"topic": "17 Security", "x": 23, "y": 5.9, "r": 14}]}, "size_profile": {"topics": ["13 Data Representation", "19 Computational thinking and Problem-solving", "16 System Software", "15 Hardware and Virtual Machines", "20 Further Programming", "14 Communication and internet technologies", "18 Artificial Intelligence (AI)", "17 Security"], "s": [1, 3, 2, 2, 1, 1, 3, 0], "m": [52, 7, 20, 22, 18, 26, 13, 17], "l": [27, 51, 35, 29, 29, 11, 8, 6]}, "diff_cov": {"tagged": 310, "total": 353, "by_tag": {"Hard": {"n": 53, "marks": 470, "mean": 8.9}, "Medium": {"n": 123, "marks": 886, "mean": 7.2}, "Easy": {"n": 134, "marks": 724, "mean": 5.4}}}}, "4": {"summary": {"total_questions": 87, "total_papers": 29, "marks_split": 2175.0, "marks_full": 2175, "unique_topics": 2, "years": [2021, 2022, 2023, 2024, 2025, 2026], "sessions": 10}, "topics": {"19 Computational thinking and Problem-solving": {"qn": 59, "papers": 29, "mean": 22.6, "median": 22.0, "cv": 0.328, "difficulty": 0.0, "size_s": 0, "size_m": 0, "size_l": 59, "single": 45, "multi": 14, "s": {"marks": 1168.5, "ym": {"2021": 222.0, "2022": 109.0, "2023": 244.0, "2024": 234.5, "2025": 242.0, "2026": 117.0}, "pct_m": 53.7, "pct_p": 100.0, "pct_q": 67.8, "rpi": 70.43, "rec": 190.7, "trend": "▶"}, "f": {"marks": 1334.0, "ym": {"2021": 222.0, "2022": 132.0, "2023": 262.0, "2024": 291.0, "2025": 310.0, "2026": 117.0}, "pct_m": 61.3, "pct_p": 100.0, "pct_q": 67.8, "rpi": 74.23, "rec": 224.2, "trend": "▶"}}, "20 Further Programming": {"qn": 42, "papers": 29, "mean": 27.9, "median": 30.0, "cv": 0.29, "difficulty": 0.0, "size_s": 0, "size_m": 0, "size_l": 42, "single": 28, "multi": 14, "s": {"marks": 1006.5, "ym": {"2021": 153.0, "2022": 116.0, "2023": 206.0, "2024": 215.5, "2025": 208.0, "2026": 108.0}, "pct_m": 46.3, "pct_p": 100.0, "pct_q": 48.3, "rpi": 62.79, "rec": 169.3, "trend": "▶"}, "f": {"marks": 1172.0, "ym": {"2021": 153.0, "2022": 139.0, "2023": 224.0, "2024": 272.0, "2025": 276.0, "2026": 108.0}, "pct_m": 53.9, "pct_p": 100.0, "pct_q": 48.3, "rpi": 66.6, "rec": 202.8, "trend": "▶"}}}, "pareto": {"s": [{"topic": "19 Computational thinking and Problem-solving", "marks": 1168.5, "cum": 53.7}, {"topic": "20 Further Programming", "marks": 1006.5, "cum": 100.0}], "f": [{"topic": "19 Computational thinking and Problem-solving", "marks": 1334.0, "cum": 61.3}, {"topic": "20 Further Programming", "marks": 1172.0, "cum": 115.2}]}, "cooccurrence": [{"a": "19 Computational thinking and Problem-solving", "b": "20 Further Programming", "count": 14}], "heatmap": {"years": [2021, 2022, 2023, 2024, 2025, 2026], "topics": ["19 Computational thinking and Problem-solving", "20 Further Programming"], "s": {"19 Computational thinking and Problem-solving": [222.0, 109.0, 244.0, 234.5, 242.0, 117.0], "20 Further Programming": [153.0, 116.0, 206.0, 215.5, 208.0, 108.0]}, "f": {"19 Computational thinking and Problem-solving": [222.0, 132.0, 262.0, 291.0, 310.0, 117.0], "20 Further Programming": [153.0, 139.0, 224.0, 272.0, 276.0, 108.0]}}, "decisions": {"s": {"high_yield": [{"topic": "19 Computational thinking and Problem-solving", "pct_m": 53.7, "pap": 100}, {"topic": "20 Further Programming", "pct_m": 46.3, "pap": 100}], "quick_wins": [], "traps": [], "qw_threshold": 8.0}, "f": {"high_yield": [{"topic": "19 Computational thinking and Problem-solving", "pct_m": 61.3, "pap": 100}, {"topic": "20 Further Programming", "pct_m": 53.9, "pap": 100}], "quick_wins": [], "traps": [], "qw_threshold": 8.0}}, "scatter": {"s": [{"topic": "19 Computational thinking and Problem-solving", "x": 59, "y": 22.6, "r": 15}, {"topic": "20 Further Programming", "x": 42, "y": 27.9, "r": 15}], "f": [{"topic": "19 Computational thinking and Problem-solving", "x": 59, "y": 22.6, "r": 15}, {"topic": "20 Further Programming", "x": 42, "y": 27.9, "r": 15}]}, "size_profile": {"topics": ["19 Computational thinking and Problem-solving", "20 Further Programming"], "s": [0, 0], "m": [0, 0], "l": [59, 42]}, "diff_cov": {"tagged": 87, "total": 87, "by_tag": {"Hard": {"n": 59, "marks": 1619, "mean": 27.4}, "Medium": {"n": 28, "marks": 556, "mean": 19.9}}}}}, "grades": {"1": {"points": [{"sess": "s21", "year": 2021, "pv": "11", "max": 75, "g": {"A": 45, "B": 40, "C": 34, "D": 28, "E": 22}}, {"sess": "s21", "year": 2021, "pv": "12", "max": 75, "g": {"A": 46, "B": 40, "C": 34, "D": 28, "E": 22}}, {"sess": "s21", "year": 2021, "pv": "13", "max": 75, "g": {"A": 45, "B": 40, "C": 34, "D": 28, "E": 22}}, {"sess": "w21", "year": 2021, "pv": "11", "max": 75, "g": {"A": 46, "B": 40, "C": 33, "D": 26, "E": 20}}, {"sess": "w21", "year": 2021, "pv": "12", "max": 75, "g": {"A": 46, "B": 40, "C": 33, "D": 26, "E": 20}}, {"sess": "w21", "year": 2021, "pv": "13", "max": 75, "g": {"A": 46, "B": 40, "C": 33, "D": 26, "E": 20}}, {"sess": "s22", "year": 2022, "pv": "11", "max": 75, "g": {"A": 45, "B": 40, "C": 34, "D": 28, "E": 21}}, {"sess": "s22", "year": 2022, "pv": "12", "max": 75, "g": {"A": 46, "B": 42, "C": 35, "D": 28, "E": 21}}, {"sess": "s22", "year": 2022, "pv": "13", "max": 75, "g": {"A": 45, "B": 41, "C": 34, "D": 28, "E": 21}}, {"sess": "w22", "year": 2022, "pv": "11", "max": 75, "g": {"A": 43, "B": 37, "C": 31, "D": 25, "E": 19}}, {"sess": "w22", "year": 2022, "pv": "12", "max": 75, "g": {"A": 44, "B": 38, "C": 33, "D": 28, "E": 22}}, {"sess": "w22", "year": 2022, "pv": "13", "max": 75, "g": {"A": 44, "B": 38, "C": 33, "D": 27, "E": 22}}, {"sess": "s23", "year": 2023, "pv": "11", "max": 75, "g": {"A": 42, "B": 36, "C": 30, "D": 24, "E": 18}}, {"sess": "s23", "year": 2023, "pv": "12", "max": 75, "g": {"A": 42, "B": 36, "C": 30, "D": 24, "E": 18}}, {"sess": "s23", "year": 2023, "pv": "13", "max": 75, "g": {"A": 42, "B": 36, "C": 30, "D": 24, "E": 18}}, {"sess": "w23", "year": 2023, "pv": "11", "max": 75, "g": {"A": 44, "B": 37, "C": 30, "D": 23, "E": 17}}, {"sess": "w23", "year": 2023, "pv": "12", "max": 75, "g": {"A": 46, "B": 38, "C": 31, "D": 24, "E": 18}}, {"sess": "w23", "year": 2023, "pv": "13", "max": 75, "g": {"A": 44, "B": 37, "C": 30, "D": 23, "E": 17}}, {"sess": "s24", "year": 2024, "pv": "11", "max": 75, "g": {"A": 47, "B": 40, "C": 35, "D": 27, "E": 20}}, {"sess": "s24", "year": 2024, "pv": "12", "max": 75, "g": {"A": 47, "B": 40, "C": 34, "D": 27, "E": 20}}, {"sess": "s24", "year": 2024, "pv": "13", "max": 75, "g": {"A": 47, "B": 40, "C": 35, "D": 27, "E": 20}}, {"sess": "w24", "year": 2024, "pv": "11", "max": 75, "g": {"A": 47, "B": 39, "C": 32, "D": 24, "E": 16}}, {"sess": "w24", "year": 2024, "pv": "12", "max": 75, "g": {"A": 44, "B": 37, "C": 30, "D": 23, "E": 16}}, {"sess": "w24", "year": 2024, "pv": "13", "max": 75, "g": {"A": 46, "B": 38, "C": 32, "D": 25, "E": 18}}, {"sess": "s25", "year": 2025, "pv": "11", "max": 75, "g": {"A": 50, "B": 44, "C": 37, "D": 30, "E": 22}}, {"sess": "s25", "year": 2025, "pv": "12", "max": 75, "g": {"A": 50, "B": 45, "C": 37, "D": 29, "E": 22}}, {"sess": "s25", "year": 2025, "pv": "13", "max": 75, "g": {"A": 53, "B": 48, "C": 40, "D": 33, "E": 25}}, {"sess": "w25", "year": 2025, "pv": "11", "max": 75, "g": {"A": 49, "B": 41, "C": 33, "D": 26, "E": 18}}, {"sess": "w25", "year": 2025, "pv": "12", "max": 75, "g": {"A": 49, "B": 41, "C": 34, "D": 27, "E": 21}}, {"sess": "w25", "year": 2025, "pv": "13", "max": 75, "g": {"A": 49, "B": 41, "C": 34, "D": 27, "E": 21}}, {"sess": "s26", "year": 2026, "pv": "11", "max": 75, "g": {"A": 48, "B": 42, "C": 34, "D": 27, "E": 20}}, {"sess": "s26", "year": 2026, "pv": "12", "max": 75, "g": {"A": 48, "B": 42, "C": 34, "D": 27, "E": 20}}, {"sess": "s26", "year": 2026, "pv": "13", "max": 75, "g": {"A": 53, "B": 47, "C": 40, "D": 33, "E": 26}}], "astar": [{"sess": "s21", "year": 2021, "max": 300, "median": 213, "min": 213, "max_a": 219, "pct": 71, "n": 3}, {"sess": "w21", "year": 2021, "max": 300, "median": 218, "min": 212, "max_a": 218, "pct": 73, "n": 5}, {"sess": "s22", "year": 2022, "max": 300, "median": 233, "min": 227, "max_a": 234, "pct": 78, "n": 10}, {"sess": "w22", "year": 2022, "max": 300, "median": 222, "min": 217, "max_a": 225, "pct": 74, "n": 12}, {"sess": "s23", "year": 2023, "max": 300, "median": 231, "min": 229, "max_a": 236, "pct": 77, "n": 10}, {"sess": "w23", "year": 2023, "max": 300, "median": 226, "min": 223, "max_a": 232, "pct": 75, "n": 12}, {"sess": "s24", "year": 2024, "max": 300, "median": 222, "min": 214, "max_a": 222, "pct": 74, "n": 9}, {"sess": "w24", "year": 2024, "max": 300, "median": 225, "min": 215, "max_a": 230, "pct": 75, "n": 12}, {"sess": "s25", "year": 2025, "max": 300, "median": 224, "min": 217, "max_a": 240, "pct": 75, "n": 11}, {"sess": "w25", "year": 2025, "max": 300, "median": 233, "min": 222, "max_a": 245, "pct": 78, "n": 12}, {"sess": "s26", "year": 2026, "max": 300, "median": 239, "min": 239, "max_a": 251, "pct": 80, "n": 13}], "missing_sessions": [], "no_data_sessions": [], "variants": ["1", "2", "3"]}, "2": {"points": [{"sess": "s21", "year": 2021, "pv": "21", "max": 75, "g": {"A": 41, "B": 34, "C": 28, "D": 22, "E": 16}}, {"sess": "s21", "year": 2021, "pv": "22", "max": 75, "g": {"A": 45, "B": 38, "C": 32, "D": 26, "E": 20}}, {"sess": "s21", "year": 2021, "pv": "23", "max": 75, "g": {"A": 41, "B": 34, "C": 28, "D": 22, "E": 16}}, {"sess": "w21", "year": 2021, "pv": "21", "max": 75, "g": {"A": 44, "B": 36, "C": 29, "D": 22, "E": 15}}, {"sess": "w21", "year": 2021, "pv": "22", "max": 75, "g": {"A": 44, "B": 36, "C": 29, "D": 22, "E": 15}}, {"sess": "w21", "year": 2021, "pv": "23", "max": 75, "g": {"A": 44, "B": 36, "C": 29, "D": 22, "E": 15}}, {"sess": "s22", "year": 2022, "pv": "21", "max": 75, "g": {"A": 43, "B": 31, "C": 25, "D": 19, "E": 14}}, {"sess": "s22", "year": 2022, "pv": "22", "max": 75, "g": {"A": 38, "B": 26, "C": 22, "D": 18, "E": 14}}, {"sess": "s22", "year": 2022, "pv": "23", "max": 75, "g": {"A": 43, "B": 31, "C": 25, "D": 19, "E": 14}}, {"sess": "w22", "year": 2022, "pv": "21", "max": 75, "g": {"A": 41, "B": 33, "C": 26, "D": 20, "E": 14}}, {"sess": "w22", "year": 2022, "pv": "22", "max": 75, "g": {"A": 45, "B": 38, "C": 31, "D": 24, "E": 18}}, {"sess": "w22", "year": 2022, "pv": "23", "max": 75, "g": {"A": 45, "B": 38, "C": 30, "D": 23, "E": 16}}, {"sess": "s23", "year": 2023, "pv": "21", "max": 75, "g": {"A": 43, "B": 34, "C": 28, "D": 22, "E": 16}}, {"sess": "s23", "year": 2023, "pv": "22", "max": 75, "g": {"A": 43, "B": 34, "C": 28, "D": 22, "E": 16}}, {"sess": "s23", "year": 2023, "pv": "23", "max": 75, "g": {"A": 43, "B": 34, "C": 28, "D": 22, "E": 16}}, {"sess": "w23", "year": 2023, "pv": "21", "max": 75, "g": {"A": 46, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "w23", "year": 2023, "pv": "22", "max": 75, "g": {"A": 47, "B": 40, "C": 33, "D": 26, "E": 18}}, {"sess": "w23", "year": 2023, "pv": "23", "max": 75, "g": {"A": 46, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "s24", "year": 2024, "pv": "21", "max": 75, "g": {"A": 47, "B": 40, "C": 33, "D": 27, "E": 21}}, {"sess": "s24", "year": 2024, "pv": "22", "max": 75, "g": {"A": 47, "B": 40, "C": 33, "D": 27, "E": 21}}, {"sess": "s24", "year": 2024, "pv": "23", "max": 75, "g": {"A": 47, "B": 40, "C": 33, "D": 27, "E": 21}}, {"sess": "w24", "year": 2024, "pv": "21", "max": 75, "g": {"A": 45, "B": 38, "C": 30, "D": 22, "E": 15}}, {"sess": "w24", "year": 2024, "pv": "22", "max": 75, "g": {"A": 42, "B": 34, "C": 26, "D": 19, "E": 12}}, {"sess": "w24", "year": 2024, "pv": "23", "max": 75, "g": {"A": 47, "B": 39, "C": 31, "D": 24, "E": 17}}, {"sess": "s25", "year": 2025, "pv": "21", "max": 75, "g": {"A": 49, "B": 42, "C": 34, "D": 26, "E": 19}}, {"sess": "s25", "year": 2025, "pv": "22", "max": 75, "g": {"A": 50, "B": 43, "C": 35, "D": 27, "E": 19}}, {"sess": "s25", "year": 2025, "pv": "23", "max": 75, "g": {"A": 62, "B": 58, "C": 50, "D": 42, "E": 35}}, {"sess": "w25", "year": 2025, "pv": "21", "max": 75, "g": {"A": 46, "B": 37, "C": 29, "D": 21, "E": 14}}, {"sess": "w25", "year": 2025, "pv": "22", "max": 75, "g": {"A": 46, "B": 37, "C": 30, "D": 23, "E": 16}}, {"sess": "w25", "year": 2025, "pv": "23", "max": 75, "g": {"A": 46, "B": 37, "C": 30, "D": 23, "E": 16}}, {"sess": "s26", "year": 2026, "pv": "21", "max": 75, "g": {"A": 51, "B": 43, "C": 36, "D": 29, "E": 22}}, {"sess": "s26", "year": 2026, "pv": "22", "max": 75, "g": {"A": 51, "B": 43, "C": 36, "D": 29, "E": 22}}, {"sess": "s26", "year": 2026, "pv": "23", "max": 75, "g": {"A": 56, "B": 48, "C": 41, "D": 35, "E": 29}}], "astar": [{"sess": "s21", "year": 2021, "max": 300, "median": 213, "min": 213, "max_a": 219, "pct": 71, "n": 3}, {"sess": "w21", "year": 2021, "max": 300, "median": 218, "min": 212, "max_a": 218, "pct": 73, "n": 5}, {"sess": "s22", "year": 2022, "max": 300, "median": 233, "min": 227, "max_a": 234, "pct": 78, "n": 10}, {"sess": "w22", "year": 2022, "max": 300, "median": 222, "min": 217, "max_a": 225, "pct": 74, "n": 12}, {"sess": "s23", "year": 2023, "max": 300, "median": 231, "min": 229, "max_a": 236, "pct": 77, "n": 10}, {"sess": "w23", "year": 2023, "max": 300, "median": 226, "min": 223, "max_a": 232, "pct": 75, "n": 12}, {"sess": "s24", "year": 2024, "max": 300, "median": 222, "min": 214, "max_a": 222, "pct": 74, "n": 9}, {"sess": "w24", "year": 2024, "max": 300, "median": 225, "min": 215, "max_a": 230, "pct": 75, "n": 12}, {"sess": "s25", "year": 2025, "max": 300, "median": 224, "min": 217, "max_a": 240, "pct": 75, "n": 11}, {"sess": "w25", "year": 2025, "max": 300, "median": 233, "min": 222, "max_a": 245, "pct": 78, "n": 12}, {"sess": "s26", "year": 2026, "max": 300, "median": 239, "min": 239, "max_a": 251, "pct": 80, "n": 13}], "missing_sessions": [], "no_data_sessions": [], "variants": ["1", "2", "3"]}, "3": {"points": [{"sess": "s21", "year": 2021, "pv": "31", "max": 75, "g": {"A": 47, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "s21", "year": 2021, "pv": "32", "max": 75, "g": {"A": 47, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "s21", "year": 2021, "pv": "33", "max": 75, "g": {"A": 47, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "w21", "year": 2021, "pv": "31", "max": 75, "g": {"A": 49, "B": 42, "C": 35, "D": 27, "E": 19}}, {"sess": "w21", "year": 2021, "pv": "32", "max": 75, "g": {"A": 49, "B": 42, "C": 35, "D": 27, "E": 19}}, {"sess": "s22", "year": 2022, "pv": "31", "max": 75, "g": {"A": 48, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "s22", "year": 2022, "pv": "32", "max": 75, "g": {"A": 48, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "s22", "year": 2022, "pv": "33", "max": 75, "g": {"A": 48, "B": 39, "C": 32, "D": 25, "E": 18}}, {"sess": "w22", "year": 2022, "pv": "31", "max": 75, "g": {"A": 46, "B": 37, "C": 31, "D": 24, "E": 17}}, {"sess": "w22", "year": 2022, "pv": "32", "max": 75, "g": {"A": 47, "B": 38, "C": 32, "D": 26, "E": 20}}, {"sess": "w22", "year": 2022, "pv": "33", "max": 75, "g": {"A": 46, "B": 37, "C": 31, "D": 24, "E": 17}}, {"sess": "s23", "year": 2023, "pv": "31", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 32, "E": 25}}, {"sess": "s23", "year": 2023, "pv": "32", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 32, "E": 25}}, {"sess": "s23", "year": 2023, "pv": "33", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 32, "E": 25}}, {"sess": "w23", "year": 2023, "pv": "31", "max": 75, "g": {"A": 49, "B": 40, "C": 34, "D": 27, "E": 21}}, {"sess": "w23", "year": 2023, "pv": "32", "max": 75, "g": {"A": 46, "B": 37, "C": 31, "D": 26, "E": 21}}, {"sess": "w23", "year": 2023, "pv": "33", "max": 75, "g": {"A": 49, "B": 40, "C": 34, "D": 27, "E": 21}}, {"sess": "s24", "year": 2024, "pv": "31", "max": 75, "g": {"A": 47, "B": 41, "C": 33, "D": 25, "E": 16}}, {"sess": "s24", "year": 2024, "pv": "32", "max": 75, "g": {"A": 47, "B": 41, "C": 33, "D": 25, "E": 16}}, {"sess": "s24", "year": 2024, "pv": "33", "max": 75, "g": {"A": 47, "B": 41, "C": 33, "D": 25, "E": 16}}, {"sess": "w24", "year": 2024, "pv": "31", "max": 75, "g": {"A": 49, "B": 40, "C": 35, "D": 29, "E": 23}}, {"sess": "w24", "year": 2024, "pv": "32", "max": 75, "g": {"A": 55, "B": 47, "C": 41, "D": 34, "E": 27}}, {"sess": "w24", "year": 2024, "pv": "33", "max": 75, "g": {"A": 49, "B": 40, "C": 35, "D": 29, "E": 23}}, {"sess": "s25", "year": 2025, "pv": "31", "max": 75, "g": {"A": 43, "B": 34, "C": 28, "D": 21, "E": 14}}, {"sess": "s25", "year": 2025, "pv": "32", "max": 75, "g": {"A": 43, "B": 36, "C": 29, "D": 22, "E": 14}}, {"sess": "s25", "year": 2025, "pv": "33", "max": 75, "g": {"A": 43, "B": 34, "C": 28, "D": 21, "E": 14}}, {"sess": "w25", "year": 2025, "pv": "31", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 31, "E": 23}}, {"sess": "w25", "year": 2025, "pv": "32", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 31, "E": 23}}, {"sess": "w25", "year": 2025, "pv": "33", "max": 75, "g": {"A": 54, "B": 46, "C": 39, "D": 32, "E": 23}}, {"sess": "s26", "year": 2026, "pv": "31", "max": 75, "g": {"A": 49, "B": 42, "C": 35, "D": 29, "E": 22}}, {"sess": "s26", "year": 2026, "pv": "32", "max": 75, "g": {"A": 49, "B": 42, "C": 35, "D": 29, "E": 22}}, {"sess": "s26", "year": 2026, "pv": "33", "max": 75, "g": {"A": 49, "B": 42, "C": 35, "D": 29, "E": 22}}], "astar": [{"sess": "s21", "year": 2021, "max": 300, "median": 213, "min": 213, "max_a": 219, "pct": 71, "n": 3}, {"sess": "w21", "year": 2021, "max": 300, "median": 218, "min": 212, "max_a": 218, "pct": 73, "n": 5}, {"sess": "s22", "year": 2022, "max": 300, "median": 233, "min": 227, "max_a": 234, "pct": 78, "n": 10}, {"sess": "w22", "year": 2022, "max": 300, "median": 222, "min": 217, "max_a": 225, "pct": 74, "n": 12}, {"sess": "s23", "year": 2023, "max": 300, "median": 231, "min": 229, "max_a": 236, "pct": 77, "n": 10}, {"sess": "w23", "year": 2023, "max": 300, "median": 226, "min": 223, "max_a": 232, "pct": 75, "n": 12}, {"sess": "s24", "year": 2024, "max": 300, "median": 222, "min": 214, "max_a": 222, "pct": 74, "n": 9}, {"sess": "w24", "year": 2024, "max": 300, "median": 225, "min": 215, "max_a": 230, "pct": 75, "n": 12}, {"sess": "s25", "year": 2025, "max": 300, "median": 224, "min": 217, "max_a": 240, "pct": 75, "n": 11}, {"sess": "w25", "year": 2025, "max": 300, "median": 233, "min": 222, "max_a": 245, "pct": 78, "n": 12}, {"sess": "s26", "year": 2026, "max": 300, "median": 239, "min": 239, "max_a": 251, "pct": 80, "n": 13}], "missing_sessions": [], "no_data_sessions": [], "variants": ["1", "2", "3"]}, "4": {"points": [{"sess": "s21", "year": 2021, "pv": "41", "max": 75, "g": {"A": 53, "B": 46, "C": 37, "D": 28, "E": 19}}, {"sess": "s21", "year": 2021, "pv": "42", "max": 75, "g": {"A": 53, "B": 46, "C": 37, "D": 28, "E": 19}}, {"sess": "s21", "year": 2021, "pv": "43", "max": 75, "g": {"A": 53, "B": 46, "C": 37, "D": 28, "E": 19}}, {"sess": "w21", "year": 2021, "pv": "41", "max": 75, "g": {"A": 50, "B": 42, "C": 35, "D": 28, "E": 21}}, {"sess": "w21", "year": 2021, "pv": "42", "max": 75, "g": {"A": 50, "B": 42, "C": 35, "D": 28, "E": 21}}, {"sess": "s22", "year": 2022, "pv": "41", "max": 75, "g": {"A": 63, "B": 54, "C": 41, "D": 28, "E": 15}}, {"sess": "s22", "year": 2022, "pv": "42", "max": 75, "g": {"A": 63, "B": 54, "C": 41, "D": 28, "E": 15}}, {"sess": "s22", "year": 2022, "pv": "43", "max": 75, "g": {"A": 63, "B": 54, "C": 41, "D": 28, "E": 15}}, {"sess": "w22", "year": 2022, "pv": "41", "max": 75, "g": {"A": 55, "B": 45, "C": 36, "D": 27, "E": 18}}, {"sess": "w22", "year": 2022, "pv": "42", "max": 75, "g": {"A": 54, "B": 45, "C": 37, "D": 28, "E": 19}}, {"sess": "w22", "year": 2022, "pv": "43", "max": 75, "g": {"A": 55, "B": 45, "C": 36, "D": 27, "E": 18}}, {"sess": "s23", "year": 2023, "pv": "41", "max": 75, "g": {"A": 62, "B": 55, "C": 42, "D": 29, "E": 16}}, {"sess": "s23", "year": 2023, "pv": "42", "max": 75, "g": {"A": 62, "B": 55, "C": 42, "D": 29, "E": 16}}, {"sess": "s23", "year": 2023, "pv": "43", "max": 75, "g": {"A": 62, "B": 55, "C": 42, "D": 29, "E": 16}}, {"sess": "w23", "year": 2023, "pv": "41", "max": 75, "g": {"A": 57, "B": 47, "C": 38, "D": 29, "E": 19}}, {"sess": "w23", "year": 2023, "pv": "42", "max": 75, "g": {"A": 59, "B": 49, "C": 40, "D": 30, "E": 19}}, {"sess": "w23", "year": 2023, "pv": "43", "max": 75, "g": {"A": 57, "B": 47, "C": 38, "D": 29, "E": 19}}, {"sess": "s24", "year": 2024, "pv": "41", "max": 75, "g": {"A": 50, "B": 39, "C": 30, "D": 22, "E": 14}}, {"sess": "s24", "year": 2024, "pv": "42", "max": 75, "g": {"A": 50, "B": 39, "C": 30, "D": 22, "E": 14}}, {"sess": "s24", "year": 2024, "pv": "43", "max": 75, "g": {"A": 50, "B": 39, "C": 30, "D": 22, "E": 14}}, {"sess": "w24", "year": 2024, "pv": "41", "max": 75, "g": {"A": 52, "B": 41, "C": 32, "D": 24, "E": 16}}, {"sess": "w24", "year": 2024, "pv": "42", "max": 75, "g": {"A": 42, "B": 33, "C": 26, "D": 19, "E": 12}}, {"sess": "w24", "year": 2024, "pv": "43", "max": 75, "g": {"A": 52, "B": 41, "C": 32, "D": 24, "E": 16}}, {"sess": "s25", "year": 2025, "pv": "41", "max": 75, "g": {"A": 53, "B": 42, "C": 34, "D": 26, "E": 18}}, {"sess": "s25", "year": 2025, "pv": "42", "max": 75, "g": {"A": 54, "B": 42, "C": 34, "D": 26, "E": 18}}, {"sess": "s25", "year": 2025, "pv": "43", "max": 75, "g": {"A": 53, "B": 42, "C": 34, "D": 26, "E": 18}}, {"sess": "w25", "year": 2025, "pv": "41", "max": 75, "g": {"A": 51, "B": 41, "C": 32, "D": 24, "E": 16}}, {"sess": "w25", "year": 2025, "pv": "42", "max": 75, "g": {"A": 49, "B": 39, "C": 30, "D": 22, "E": 13}}, {"sess": "w25", "year": 2025, "pv": "43", "max": 75, "g": {"A": 49, "B": 39, "C": 30, "D": 21, "E": 13}}, {"sess": "s26", "year": 2026, "pv": "41", "max": 75, "g": {"A": 58, "B": 45, "C": 37, "D": 28, "E": 19}}, {"sess": "s26", "year": 2026, "pv": "42", "max": 75, "g": {"A": 58, "B": 45, "C": 37, "D": 28, "E": 19}}, {"sess": "s26", "year": 2026, "pv": "43", "max": 75, "g": {"A": 58, "B": 45, "C": 37, "D": 28, "E": 19}}], "astar": [{"sess": "s21", "year": 2021, "max": 300, "median": 213, "min": 213, "max_a": 219, "pct": 71, "n": 3}, {"sess": "w21", "year": 2021, "max": 300, "median": 218, "min": 212, "max_a": 218, "pct": 73, "n": 5}, {"sess": "s22", "year": 2022, "max": 300, "median": 233, "min": 227, "max_a": 234, "pct": 78, "n": 10}, {"sess": "w22", "year": 2022, "max": 300, "median": 222, "min": 217, "max_a": 225, "pct": 74, "n": 12}, {"sess": "s23", "year": 2023, "max": 300, "median": 231, "min": 229, "max_a": 236, "pct": 77, "n": 10}, {"sess": "w23", "year": 2023, "max": 300, "median": 226, "min": 223, "max_a": 232, "pct": 75, "n": 12}, {"sess": "s24", "year": 2024, "max": 300, "median": 222, "min": 214, "max_a": 222, "pct": 74, "n": 9}, {"sess": "w24", "year": 2024, "max": 300, "median": 225, "min": 215, "max_a": 230, "pct": 75, "n": 12}, {"sess": "s25", "year": 2025, "max": 300, "median": 224, "min": 217, "max_a": 240, "pct": 75, "n": 11}, {"sess": "w25", "year": 2025, "max": 300, "median": 233, "min": 222, "max_a": 245, "pct": 78, "n": 12}, {"sess": "s26", "year": 2026, "max": 300, "median": 239, "min": 239, "max_a": 251, "pct": 80, "n": 13}], "missing_sessions": [], "no_data_sessions": ["s22"], "variants": ["1", "2", "3"]}}, "meta": {"years": [2021, 2022, 2023, 2024, 2025, 2026], "n_rows": 961, "n_papers": 127, "generated": "2026-11-30"}};
// Correct the supplied display labels without changing any of its statistics.
const componentLabels = {1:'P1 · Theory Fundamentals',2:'P2 · Problem-solving and Programming',3:'P3 · Advanced Theory',4:'P4 · Practical'};
const state = { tab:null, mode:'s', sortKey:'rpi', sortDir:-1, variant:{}, query:'' };
const GC = {A:'var(--analysis-grade-a)',B:'var(--analysis-grade-b)',C:'var(--analysis-grade-c)',D:'var(--red)',E:'var(--analysis-grade-e)'};
const SESSION_LABELS = {m:'Mar',s:'Jun',w:'Nov'};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt = (x,d=1) => (x==null||isNaN(x)) ? '–' : Number(x).toFixed(d);
const nf = x => (x==null) ? '–' : Number(x).toLocaleString('en-US');
function sessLabel(s){ return SESSION_LABELS[s[0]] + ' ’' + s.slice(1); }
function comp(){ return DATA.comps[state.tab]; }
function modeKey(){ return state.mode; }
function marksOf(t){ return t[state.mode].marks; }

/* ---------- tabs ---------- */
function initTabs(){
  const el = $('tabs'); el.innerHTML='';
  for(const [c,label] of Object.entries(componentLabels)){
    const b=document.createElement('button');
    b.type='button'; b.className='tab'; b.textContent=label; b.dataset.comp=c;
    b.onclick=()=>{ state.tab=c; state.sortKey='rpi'; state.sortDir=-1; state.query=''; $('search').value=''; render(); };
    el.appendChild(b);
  }
  state.tab = Object.keys(DATA.compLabels)[0];
}
function setMode(m){ state.mode=m; render(); }

/* ---------- render root ---------- */
function render(){
  document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.comp===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('#modeSeg button').forEach(b=>{const active=b.dataset.m===state.mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  const c=comp();
  renderKpis(c); renderBars(c); renderScatter(c); renderPareto(c);
  renderTable(c); renderHeatmap(c); renderCooccur(c); renderSize(c); renderDecisions(c);
  renderGrades(c);
  $('compTitle').textContent = componentLabels[state.tab];
}

/* ---------- KPIs ---------- */
function renderKpis(c){
  const s=c.summary, dc=c.diff_cov;
  const cov = dc.total? Math.round(100*dc.tagged/dc.total):0;
  const tagInfo = Object.entries(dc.by_tag||{}).map(([k,v])=>`${k} ${fmt(v.mean)}m (n=${v.n})`).join(' · ');
  $('kpis').innerHTML =
   kpi(nf(s.total_questions),'Questions', `${s.unique_topics} tagged topics`) +
   kpi(nf(s.total_papers),'Papers', `${s.sessions} series · ${s.years[0]}–${s.years[s.years.length-1]}`) +
   kpi(nf(s.marks_full),'Total marks', state.mode==='s' ? 'split view total: '+nf(s.marks_split) : 'full view (as printed)') +
   kpi(nf(s.unique_topics),'Topics','syllabus sections') +
   kpi(cov+'%','Difficulty tags', tagInfo || 'no bank tags for this paper') +
   kpi(s.years.length,'Exam years', s.years.join(', '));
}
function kpi(v,l,sub){ return `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div><div class="s">${sub}</div></div>`; }

/* ---------- SVG helpers ---------- */
function svgEl(w,h){ return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">`; }
function hbar(items, opts={}){
  const W=560, rowH=opts.rowH||24, padL=opts.padL||210, padR=64, top=8;
  const H=top+items.length*rowH+18;
  const max=Math.max(...items.map(i=>i.value),1);
  let s=svgEl(W,H);
  items.forEach((it,i)=>{
    const y=top+i*rowH;
    const bw=(W-padL-padR)*it.value/max;
    const color=it.color||(opts.color||'var(--primary)');
    s+=`<text x="${padL-8}" y="${y+14}" text-anchor="end" fill="var(--fg)" font-size="11.5">${esc(it.label)}</text>`;
    s+=`<rect x="${padL}" y="${y+3}" width="${Math.max(bw,1)}" height="${rowH-10}" rx="3" fill="${color}" opacity="0.85"><title>${esc(it.label)}: ${fmt(it.value,opts.dec!=null?opts.dec:0)}</title></rect>`;
    s+=`<text x="${padL+bw+7}" y="${y+14}" fill="var(--fg-dim)" font-size="11">${fmt(it.value,opts.dec!=null?opts.dec:0)}${opts.suffix||''}</title></text>`.replace('</title>','');
    s=s.replace(/<\/text>$/,'</text>');
  });
  s+='</svg>';
  return s;
}
function renderBars(c){
  const topics=c.topics;
  const byMarks=Object.entries(topics).map(([t,e])=>({label:short(t),value:marksOf(e),_t:t}))
    .sort((a,b)=>b.value-a.value).slice(0,12);
  const byQ=Object.entries(topics).map(([t,e])=>({label:short(t),value:e.qn,color:'var(--purple)'}))
    .sort((a,b)=>b.value-a.value).slice(0,12);
  $('chartTopMarks').innerHTML = hbar(byMarks,{suffix:' m',dec:0});
  $('chartTopQ').innerHTML = hbar(byQ,{suffix:' q',dec:0});
}
function short(t){ return t.length>34? t.slice(0,33)+'…' : t; }

/* ---------- scatter ---------- */
function renderScatter(c){
  const pts=c.scatter[state.mode];
  const W=560,H=300,pl=46,pr=14,pt=14,pb=40;
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y);
  const xmax=Math.max(...xs,1), ymax=Math.max(...ys,1)*1.1;
  const X=v=>pl+(W-pl-pr)*v/xmax, Y=v=>H-pb-(H-pt-pb)*v/ymax;
  let s=svgEl(W,H);
  for(let i=0;i<=4;i++){
    const gy=pt+(H-pt-pb)*i/4, yv=ymax*(1-i/4);
    s+=`<line x1="${pl}" y1="${gy}" x2="${W-pr}" y2="${gy}" stroke="var(--border)"/>`;
    s+=`<text x="${pl-6}" y="${gy+4}" text-anchor="end" fill="var(--fg-dim)" font-size="10">${yv.toFixed(1)}</text>`;
    const gx=pl+(W-pl-pr)*i/4, xv=xmax*i/4;
    s+=`<text x="${gx}" y="${H-pb+16}" text-anchor="middle" fill="var(--fg-dim)" font-size="10">${Math.round(xv)}</text>`;
  }
  s+=`<text x="${(W+pl)/2}" y="${H-6}" text-anchor="middle" fill="var(--fg-dim)" font-size="11">Questions for topic</text>`;
  s+=`<text x="12" y="${(H)/2}" transform="rotate(-90 12 ${H/2})" text-anchor="middle" fill="var(--fg-dim)" font-size="11">Mean marks</text>`;
  pts.forEach(p=>{
    const color = p.y>=7?'var(--red)':(p.y>=4?'var(--yellow)':'var(--green)');
    s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r}" fill="${color}" fill-opacity="0.55" stroke="${color}"><title>${esc(p.topic)} — ${p.x} questions, mean ${fmt(p.y)}m</title></circle>`;
    if(p.r>=9) s+=`<text x="${X(p.x)}" y="${Y(p.y)+3}" text-anchor="middle" fill="var(--analysis-bubble-label)" font-size="8.5" font-weight="700">${p.x}</text>`;
  });
  s+='</svg>';
  $('chartScatter').innerHTML=s;
}

/* ---------- pareto ---------- */
function renderPareto(c){
  const items=c.pareto[state.mode];
  const W=560,H=300,pl=40,pr=44,pt=16,pb=64;
  const n=Math.min(items.length,14);
  const show=items.slice(0,n);
  const max=Math.max(...show.map(i=>i.marks),1);
  const bw=(W-pl-pr)/n;
  let s=svgEl(W,H);
  for(let i=0;i<=4;i++){
    const gy=pt+(H-pt-pb)*i/4;
    s+=`<line x1="${pl}" y1="${gy}" x2="${W-pr}" y2="${gy}" stroke="var(--border)"/>`;
    s+=`<text x="${pl-6}" y="${gy+4}" text-anchor="end" fill="var(--fg-dim)" font-size="10">${Math.round(max*(1-i/4))}</text>`;
    s+=`<text x="${W-pr+6}" y="${gy+4}" fill="var(--fg-dim)" font-size="10">${Math.round(100*(1-i/4))}%</text>`;
  }
  let path='';
  show.forEach((it,i)=>{
    const x=pl+i*bw, h=(H-pt-pb)*it.marks/max;
    s+=`<rect x="${x+3}" y="${H-pb-h}" width="${bw-6}" height="${h}" rx="2" fill="var(--primary)" opacity="0.85"><title>${esc(it.topic)}: ${fmt(it.marks,0)} m</title></rect>`;
    const label=short(it.topic).split(' ').slice(0,2).join(' ');
    s+=`<text x="${x+bw/2}" y="${H-pb+14}" text-anchor="middle" fill="var(--fg-dim)" font-size="8.5" transform="rotate(35 ${x+bw/2} ${H-pb+14})">${esc(label)}</text>`;
    const cy=pt+(H-pt-pb)*(1-it.cum/100);
    path+=(i?'L':'M')+(x+bw/2)+' '+cy+' ';
  });
  s+=`<path d="${path}" fill="none" stroke="var(--yellow)" stroke-width="2"/>`;
  show.forEach((it,i)=>{
    const x=pl+i*bw+bw/2, cy=pt+(H-pt-pb)*(1-it.cum/100);
    s+=`<circle cx="${x}" cy="${cy}" r="3" fill="var(--yellow)"><title>cumulative ${fmt(it.cum,1)}%</title></circle>`;
  });
  s+='</svg>';
  $('chartPareto').innerHTML=s;
}

/* ---------- RPI table ---------- */
function renderTable(c){
  const q=state.query.toLowerCase();
  let rows=Object.entries(c.topics).filter(([t])=>!q||t.toLowerCase().includes(q));
  const k=state.sortKey, dir=state.sortDir;
  const val=(t,e)=>{
    switch(k){
      case 'topic': return t.toLowerCase();
      case 'qn': return e.qn;
      case 'papers': return e.papers;
      case 'marks': return marksOf(e);
      case 'pct': return e[state.mode].pct_m;
      case 'mean': return e.mean;
      case 'rec': return e[state.mode].rec;
      case 'diff': return e.difficulty;
      case 'cv': return e.cv==null?-1:e.cv;
      default: return e[state.mode].rpi;
    }
  };
  rows.sort((a,b)=>{const x=val(a[0],a[1]),y=val(b[0],b[1]); return (x>y?1:x<y?-1:0)*dir;});
  const maxRpi=Math.max(...Object.values(c.topics).map(e=>e[state.mode].rpi),1);
  const heading=(key,label)=>`<th scope="col" class="${key==='topic'?'':'num'}"${k===key?` aria-sort="${dir===1?'ascending':'descending'}"`:''}><button type="button" data-k="${key}">${label}</button></th>`;
  let html=`<thead><tr>
    ${heading('topic','Topic')}${heading('rpi','RPI')}<th scope="col" style="width:90px" aria-label="RPI bar"></th>
    ${heading('pct','% marks')}${heading('marks','Marks')}
    ${heading('qn','Qs')}${heading('papers','Papers')}
    ${heading('mean','Mean')}<th scope="col">Trend</th>
    ${heading('diff','Diff')}${heading('rec','Recency')}
    ${heading('cv','CV')}<th scope="col">Sizes s/m/l</th></tr></thead><tbody>`;
  for(const [t,e] of rows){
    const m=e[state.mode];
    const trCls = m.trend==='▲'?'tr-up':(m.trend==='▼'?'tr-down':'tr-flat');
    const dBadge = e.difficulty>=4?`<span class="chip r">${fmt(e.difficulty)}</span>`:
                   e.difficulty>=2?`<span class="chip a">${fmt(e.difficulty)}</span>`:
                   `<span class="chip g">${fmt(e.difficulty)}</span>`;
    html+=`<tr>
      <td title="${esc(t)}">${esc(t)}</td>
      <td class="num"><b>${fmt(m.rpi,1)}</b></td>
      <td><span class="rpi-bar" style="width:${Math.round(70*m.rpi/maxRpi)}px"></span></td>
      <td class="num">${fmt(m.pct_m,1)}</td>
      <td class="num">${fmt(m.marks,1)}</td>
      <td class="num">${e.qn}</td>
      <td class="num">${e.papers}</td>
      <td class="num">${fmt(e.mean,1)}</td>
      <td class="${trCls}">${m.trend}</td>
      <td class="num">${dBadge}</td>
      <td class="num">${fmt(m.rec,1)}</td>
      <td class="num">${e.cv==null?'–':fmt(e.cv,2)}</td>
      <td class="num">${e.size_s}/${e.size_m}/${e.size_l}</td></tr>`;
  }
  if (!rows.length) html+='<tr><td colspan="13">No topics match this filter.</td></tr>';
  html+='</tbody>';
  const table=$('rpiTable');
  table.innerHTML=html;
  table.querySelectorAll('button[data-k]').forEach(button=>{
    button.onclick=()=>{
      const k=button.dataset.k;
      if(state.sortKey===k) state.sortDir*=-1; else {state.sortKey=k; state.sortDir=(k==='topic')?1:-1;}
      renderTable(comp());
      table.querySelector(`button[data-k="${k}"]`).focus({preventScroll:true});
    };
  });
}

/* ---------- heatmap ---------- */
function renderHeatmap(c){
  const h=c.heatmap, years=h.years;
  const topics=h.topics.slice().sort((a,b)=>{
    const av=h[state.mode][a].reduce((x,y)=>x+y,0), bv=h[state.mode][b].reduce((x,y)=>x+y,0);
    return bv-av;});
  const cell=Math.min(64, Math.floor(520/Math.max(years.length,1)));
  const pl=Math.min(240, Math.max(140, 200));
  const rowH=24, W=pl+cell*years.length+10, H=34+topics.length*rowH+8;
  let max=0; topics.forEach(t=>h[state.mode][t].forEach(v=>{if(v>max)max=v;}));
  max=max||1;
  let s=svgEl(W,H);
  years.forEach((y,i)=>{
    s+=`<text x="${pl+cell*i+cell/2}" y="16" text-anchor="middle" fill="var(--fg-dim)" font-size="11">${y}</text>`;
  });
  topics.forEach((t,r)=>{
    const y=30+r*rowH;
    s+=`<text x="${pl-8}" y="${y+15}" text-anchor="end" fill="var(--fg)" font-size="11">${esc(short(t))}</text>`;
    h[state.mode][t].forEach((v,i)=>{
      const a=v/max;
      const bg=v===0?'var(--card)':`rgb(var(--analysis-heat-rgb) / ${0.15+0.85*a})`;
      s+=`<rect x="${pl+cell*i}" y="${y+2}" width="${cell-2}" height="${rowH-4}" rx="3" fill="${bg}"><title>${esc(t)} · ${years[i]}: ${fmt(v,1)} m</title></rect>`;
      if(v>0) s+=`<text x="${pl+cell*i+cell/2-1}" y="${y+15}" text-anchor="middle" fill="${a>0.55?'var(--analysis-heat-label)':'var(--fg)'}" font-size="10">${Math.round(v)}</text>`;
    });
  });
  s+='</svg>';
  $('chartHeatmap').innerHTML=s;
}

/* ---------- cooccurrence ---------- */
function renderCooccur(c){
  let html='<thead><tr><th>#</th><th>Topic A</th><th>Topic B</th><th class="num">Questions</th></tr></thead><tbody>';
  c.cooccurrence.forEach((p,i)=>{
    html+=`<tr><td>${i+1}</td><td>${esc(p.a)}</td><td>${esc(p.b)}</td><td class="num">${p.count}</td></tr>`;
  });
  if(!c.cooccurrence.length) html+='<tr><td colspan="4" class="hint">No multi-topic questions in this component.</td></tr>';
  $('coocTable').innerHTML=html+'</tbody>';
}

/* ---------- size profile ---------- */
function renderSize(c){
  const sp=c.size_profile;
  const items=sp.topics.map((t,i)=>({label:short(t),value:sp.s[i],color:'var(--green)'}));
  // stacked: build custom
  const W=560, rowH=24, padL=210, padR=50, top=8;
  const H=top+sp.topics.length*rowH+18;
  const totals=sp.topics.map((_,i)=>sp.s[i]+sp.m[i]+sp.l[i]);
  const max=Math.max(...totals,1);
  let s=svgEl(W,H);
  sp.topics.forEach((t,i)=>{
    const y=top+i*rowH, tot=totals[i];
    let x=padL;
    const seg=(v,color)=>{
      const w=(W-padL-padR)*v/max;
      if(w>0){ s+=`<rect x="${x}" y="${y+3}" width="${w}" height="${rowH-10}" fill="${color}" opacity="0.9"><title>${esc(t)}: ${v} ${color==='var(--green)'?'small':color==='var(--yellow)'?'medium':'large'} questions</title></rect>`;
        x+=w; }
    };
    s+=`<text x="${padL-8}" y="${y+14}" text-anchor="end" fill="var(--fg)" font-size="11.5">${esc(short(t))}</text>`;
    seg(sp.s[i],'var(--green)'); seg(sp.m[i],'var(--yellow)'); seg(sp.l[i],'var(--red)');
    s+=`<text x="${x+7}" y="${y+14}" fill="var(--fg-dim)" font-size="11">${tot}</text>`;
  });
  s+='</svg>';
  $('chartSize').innerHTML=s;
}

/* ---------- decisions ---------- */
function renderDecisions(c){
  const d=c.decisions[state.mode];
  const item=(x,g)=>`<div class="item"><span class="t">${esc(x.topic)}</span><span class="g">${g(x)}</span></div>`;
  $('decHigh').innerHTML =
    `<div class="rule">rule: ≥60% of papers AND ≥3% of marks (${state.mode==='s'?'split':'full'} view)</div>`+
    (d.high_yield.length? d.high_yield.map(x=>item(x,y=>`${y.pct_m}% marks · ${y.pap}% papers`)).join('')
      :'<div class="item"><span class="g">none in this component</span></div>');
  $('decQuick').innerHTML =
    `<div class="rule">rule: ≥5 questions AND mean ≤ ${fmt(d.qw_threshold,1)} (adaptive 40th pct, clamp 5–8)</div>`+
    (d.quick_wins.length? d.quick_wins.map(x=>item(x,y=>`${y.qn} qs · mean ${fmt(y.mean,1)}m`)).join('')
      :'<div class="item"><span class="g">none in this component</span></div>');
  $('decTraps').innerHTML =
    `<div class="rule">rule: ≤30% of papers AND (mean ≥7 OR recency &gt;5)</div>`+
    (d.traps.length? d.traps.map(x=>item(x,y=>`${y.papers} papers · mean ${fmt(y.mean,1)}m · rec ${fmt(y.rec,1)}`)).join('')
      :'<div class="item"><span class="g">none in this component</span></div>');
}

/* ---------- grades ---------- */
function sessionOrder(points){
  const map=new Map();
  points.forEach(p=>{ if(!map.has(p.sess)) map.set(p.sess,{sess:p.sess,year:p.year}); });
  const mo={m:0,s:1,w:2};
  return [...map.values()].sort((a,b)=> a.year-b.year || mo[a.sess[0]]-mo[b.sess[0]]);
}
function filteredPoints(g){
  const v=state.variant[state.tab]||0;
  return g.points.filter(p=> v===0 || p.pv.endsWith(String(v)));
}
function renderGrades(c){
  const g=DATA.grades[state.tab];
  const maxMark=Math.max(...g.points.map(p=>p.max));
  // Component (not overall A*) grade thresholds can be filtered by variant.
  const variant=state.variant[state.tab]||0;
  const options=[0,...g.variants].map(v=>{
    const active=variant===Number(v);
    return `<button type="button" data-v="${v}" class="${active?'active':''}" aria-pressed="${active}">${v||'All'}</button>`;
  });
  const filter=$('vfGrades');
  filter.innerHTML=`<div class="vf" role="group" aria-label="Grade-boundary variant"><span class="hint">Variant:</span>${options.join('')}</div>`;
  filter.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const selected=b.dataset.v;
    state.variant[state.tab]=Number(selected);
    renderGrades(comp());
    filter.querySelector(`button[data-v="${selected}"]`).focus({preventScroll:true});
  });

  // notes
  let notes='';
  if(g.missing_sessions.length)
    notes+=`<div class="note warn">No official grade-threshold file published for: ${g.missing_sessions.map(sessLabel).join(', ')} — series omitted from charts (question data exists).</div>`;
  if(g.no_data_sessions && g.no_data_sessions.length)
    notes+=`<div class="note warn">Boundaries shown for ${g.no_data_sessions.map(sessLabel).join(', ')}, but question-level data for that series is absent from both question banks — excluded from topic statistics.</div>`;
  $('gradeNotes').innerHTML=notes;

  renderGradeTrend(g);
  renderAstar(g);
  renderRuler(g,maxMark);
  renderSpread(g);
  renderAstarTable(g);
}
function renderGradeTrend(g){
  const pts=filteredPoints(g);
  const sess=sessionOrder(pts);
  if(!sess.length){ $('chartGradeTrend').innerHTML=''; return; }
  const W=560,H=300,pl=42,pr=16,pt=16,pb=52;
  let max=0; pts.forEach(p=>{ ['A','B','C','D','E'].forEach(k=>{ if(p.g[k]>max)max=p.g[k]; }); });
  max=Math.ceil(max/10)*10;
  const X=i=> sess.length>1? pl+(W-pl-pr)*i/(sess.length-1) : (W)/2;
  const Y=v=> H-pb-(H-pt-pb)*v/max;
  let s=svgEl(W,H);
  for(let i=0;i<=5;i++){
    const gy=pt+(H-pt-pb)*i/5, yv=max*(1-i/5);
    s+=`<line x1="${pl}" y1="${gy}" x2="${W-pr}" y2="${gy}" stroke="var(--border)"/>`;
    s+=`<text x="${pl-6}" y="${gy+4}" text-anchor="end" fill="var(--fg-dim)" font-size="10">${Math.round(yv)}</text>`;
  }
  sess.forEach((se,i)=>{
    if(sess.length<=9||i%2===0)
      s+=`<text x="${X(i)}" y="${H-pb+16}" text-anchor="middle" fill="var(--fg-dim)" font-size="9" transform="rotate(40 ${X(i)} ${H-pb+16})">${sessLabel(se.sess)}</text>`;
  });
  ['A','B','C','D','E'].forEach(k=>{
    let segs=[],cur=[];
    sess.forEach((se,i)=>{
      const rows=pts.filter(p=>p.sess===se.sess);
      if(!rows.length){ if(cur.length){segs.push(cur);cur=[];} return; }
      const vals=rows.map(p=>p.g[k]).sort((a,b)=>a-b);
      const med= vals.length%2? vals[(vals.length-1)/2] : (vals[vals.length/2-1]+vals[vals.length/2])/2;
      cur.push([X(i),Y(med),med,se.sess,Math.min(...vals),Math.max(...vals)]);
    });
    if(cur.length)segs.push(cur);
    segs.forEach(seg=>{
      const d=seg.map((p,j)=>(j?'L':'M')+p[0]+' '+p[1]).join(' ');
      s+=`<path d="${d}" fill="none" stroke="${GC[k]}" stroke-width="2"/>`;
      seg.forEach(p=>{ s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${GC[k]}"><title>${k} · ${sessLabel(p[3])}: median ${fmt(p[2],1)} (min ${p[4]}, max ${p[5]})</title></circle>`; });
    });
  });
  s+='</svg>';
  $('chartGradeTrend').innerHTML=s;
}
function renderAstar(g){
  const rows=g.astar;
  if(!rows.length){ $('chartAstar').innerHTML='<div class="hint">No syllabus-level A* data parsed.</div>'; return; }
  const W=560,H=210,pl=44,pr=16,pt=14,pb=44;
  let max=Math.max(...rows.map(r=>r.max_a)), min=Math.min(...rows.map(r=>r.min));
  max=Math.ceil(max/10)*10; min=Math.floor(min/10)*10;
  const X=i=> rows.length>1? pl+(W-pl-pr)*i/(rows.length-1): W/2;
  const Y=v=> H-pb-(H-pt-pb)*(v-min)/((max-min)||1);
  let s=svgEl(W,H);
  for(let i=0;i<=4;i++){
    const gy=pt+(H-pt-pb)*i/4, yv=max-(max-min)*i/4;
    s+=`<line x1="${pl}" y1="${gy}" x2="${W-pr}" y2="${gy}" stroke="var(--border)"/>`;
    s+=`<text x="${pl-6}" y="${gy+4}" text-anchor="end" fill="var(--fg-dim)" font-size="10">${Math.round(yv)}</text>`;
  }
  // band min-max
  let up=rows.map((r,i)=>[X(i),Y(r.max_a)]), dn=rows.map((r,i)=>[X(i),Y(r.min)]).reverse();
  const band=up.map((p,j)=>(j?'L':'M')+p[0]+' '+p[1]).join(' ')+' '+dn.map(p=>'L'+p[0]+' '+p[1]).join(' ')+' Z';
  s+=`<path d="${band}" fill="color-mix(in srgb, var(--purple) 15%, var(--card))" stroke="none"/>`;
  let d=rows.map((r,i)=>(i?'L':'M')+X(i)+' '+Y(r.median)).join(' ');
  s+=`<path d="${d}" fill="none" stroke="var(--purple)" stroke-width="2.2"/>`;
  rows.forEach((r,i)=>{
    s+=`<circle cx="${X(i)}" cy="${Y(r.median)}" r="3.4" fill="var(--purple)"><title>${sessLabel(r.sess)}: A* median ${r.median} · min ${r.min} · max ${r.max_a} of ${r.max} (${r.pct}%) · ${r.n} routes</title></circle>`;
    if(rows.length<=9||i%2===0)
      s+=`<text x="${X(i)}" y="${H-pb+16}" text-anchor="middle" fill="var(--fg-dim)" font-size="9" transform="rotate(40 ${X(i)} ${H-pb+16})">${sessLabel(r.sess)}</text>`;
  });
  s+='</svg>';
  $('chartAstar').innerHTML=s;
}
function renderRuler(g,maxMark){
  const pts=filteredPoints(g);
  const W=560,H=150,pl=30,pr=30,axisY=96;
  let s=svgEl(W,H);
  const X=v=> pl+(W-pl-pr)*v/maxMark;
  s+=`<line x1="${pl}" y1="${axisY}" x2="${W-pr}" y2="${axisY}" stroke="var(--border)" stroke-width="2"/>`;
  for(let v=0;v<=maxMark;v+=(maxMark>80?20:10)){
    s+=`<line x1="${X(v)}" y1="${axisY}" x2="${X(v)}" y2="${axisY+5}" stroke="var(--border-strong)"/>`;
    s+=`<text x="${X(v)}" y="${axisY+18}" text-anchor="middle" fill="var(--fg-dim)" font-size="10">${v}</text>`;
  }
  ['A','B','C','D','E'].forEach((k,i)=>{
    const vals=pts.map(p=>p.g[k]).filter(v=>v!=null);
    if(!vals.length) return;
    const lo=Math.min(...vals), hi=Math.max(...vals);
    const y=22+i*13;
    s+=`<rect x="${X(lo)}" y="${y}" width="${Math.max(X(hi)-X(lo),2)}" height="9" rx="4" fill="${GC[k]}" opacity="0.8"><title>${k}: ${lo}–${hi} across selected variants (spread ${hi-lo})</title></rect>`;
    s+=`<text x="${X(hi)+7}" y="${y+8}" fill="var(--fg-dim)" font-size="10">${k} ${lo}–${hi}</text>`;
  });
  // A* pace (official overall A*% × component max) using latest session
  const last=g.astar[g.astar.length-1];
  if(last){
    const pace=Math.round(last.pct/100*maxMark);
    s+=`<line x1="${X(pace)}" y1="14" x2="${X(pace)}" y2="${axisY}" stroke="var(--purple)" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s+=`<text x="${X(pace)}" y="10" text-anchor="middle" fill="var(--purple)" font-size="10">A* pace ≈ ${pace} (${last.pct}%)</text>`;
  }
  s+=`<text x="${W/2}" y="${H-6}" text-anchor="middle" fill="var(--fg-dim)" font-size="10.5">raw marks · coloured spans = min–max across selected variant-papers · dashed = A* pace est. (official overall A*% × component max)</text>`;
  s+='</svg>';
  $('chartRuler').innerHTML=s;
}
function renderSpread(g){
  const pts=filteredPoints(g);
  let html='<thead><tr><th>Grade</th><th class="num">Min</th><th class="num">Max</th><th class="num">Spread</th><th class="num">Latest median</th></tr></thead><tbody>';
  const sess=sessionOrder(pts); const latest=sess.length?sess[sess.length-1].sess:null;
  ['A','B','C','D','E'].forEach(k=>{
    const vals=pts.map(p=>p.g[k]).filter(v=>v!=null);
    if(!vals.length){ html+=`<tr><td>${k}</td><td colspan="4" class="num">–</td></tr>`; return; }
    const lo=Math.min(...vals), hi=Math.max(...vals);
    let med='–';
    if(latest){
      const lv=pts.filter(p=>p.sess===latest).map(p=>p.g[k]).sort((a,b)=>a-b);
      if(lv.length) med= lv.length%2? lv[(lv.length-1)/2] : (lv[lv.length/2-1]+lv[lv.length/2])/2;
    }
    html+=`<tr><td><span class="chip" style="background:color-mix(in srgb, ${GC[k]} 13.33%, transparent);color:${GC[k]};border-color:color-mix(in srgb, ${GC[k]} 40%, transparent)">${k}</span></td>
      <td class="num">${lo}</td><td class="num">${hi}</td><td class="num">${hi-lo}</td>
      <td class="num">${fmt(med,med==='–'?0:1)}${latest?` <span class="hint">(${sessLabel(latest)})</span>`:''}</td></tr>`;
  });
  $('spreadTable').innerHTML=html+'</tbody>';
}
function renderAstarTable(g){
  let html='<thead><tr><th>Series</th><th class="num">A* median</th><th class="num">Min</th><th class="num">Max</th><th class="num">% of max</th><th class="num">Routes</th></tr></thead><tbody>';
  g.astar.forEach(r=>{
    html+=`<tr><td>${sessLabel(r.sess)}</td><td class="num">${r.median}</td><td class="num">${r.min}</td>
      <td class="num">${r.max_a}</td><td class="num">${r.pct}%</td><td class="num">${r.n}</td></tr>`;
  });
  html+='</tbody>';
  $('astarTable').innerHTML=html;
}

/* ---------- search ---------- */
function onSearch(v){ state.query=v.trim(); renderTable(comp()); }

/* ---------- init ---------- */
window.addEventListener('DOMContentLoaded',()=>{
  initTabs();
  render();
});
// Bind the three original inline events in the same local controller.
$('modeSeg').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.m)));
$('search').addEventListener('input',e=>onSearch(e.currentTarget.value));
})();
