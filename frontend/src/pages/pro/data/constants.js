// ─── DARK THEME ───────────────────────────────────────────────────────────────
export const DARK = {
  bg:      '#0D0F12',
  surface: '#141719',
  raised:  '#1A1D21',
  border:  '#252830',
  borderL: '#2E3240',
  muted:   '#6B7280',
  faint:   '#374151',
  text:    '#F1F3F5',
  textSub: '#9CA3AF',
  accent:  '#4F8EF7',
  green:   '#34D399',
  amber:   '#F59E0B',
  red:     '#F87171',
  purple:  '#A78BFA',
}

// ─── LIGHT THEME ──────────────────────────────────────────────────────────────
export const LIGHT = {
  bg:      '#F4F6F9',
  surface: '#FFFFFF',
  raised:  '#F0F2F5',
  border:  '#E2E5EA',
  borderL: '#CBD0D8',
  muted:   '#6B7280',
  faint:   '#9CA3AF',
  text:    '#111827',
  textSub: '#374151',
  accent:  '#2563EB',
  green:   '#059669',
  amber:   '#D97706',
  red:     '#DC2626',
  purple:  '#7C3AED',
}

// ─── 3 CAREER LEVELS / TRACKS (30 AUTO-GRADED ELO LABS) ───────────────────────
export const CAREER_TRACKS = [
  {
    id: 'data_scientist',
    title: 'Data Scientist',
    level: 'Level 1 · Beginner → Intermediate',
    eloRange: '820 – 1100',
    accent: '#4F8EF7',
    iconName: 'Database',
    description: 'Start from Python fundamentals and master data cleaning, statistics, regression, clustering, and evaluation.',
    skills: ['Python', 'Data Analysis', 'Statistics', 'ML Basics'],
    progress: 0,
    totalModules: 10,
    doneModules: 0,
  },
  {
    id: 'ml_engineer',
    title: 'ML Engineer',
    level: 'Level 2 · Advanced',
    eloRange: '1130 – 1400',
    accent: '#A78BFA',
    iconName: 'Cpu',
    description: 'Build, cross-validate, tune, and deploy production Scikit-Learn and neural ML pipelines.',
    skills: ['Neural Nets', 'Scikit-Learn', 'Cross-Val & Tuning', 'MLOps'],
    progress: 0,
    totalModules: 10,
    doneModules: 0,
  },
  {
    id: 'ai_researcher',
    title: 'AI Researcher',
    level: 'Level 3 · Expert',
    eloRange: '1430 – 1700',
    accent: '#F472B6',
    iconName: 'Brain',
    description: 'Implement Transformer attention, positional encoding, layer norm, and vector RAG pipelines from scratch.',
    skills: ['Transformers', 'Multi-Head Attention', 'NLP', 'Vector RAG'],
    progress: 0,
    totalModules: 10,
    doneModules: 0,
  },
]

export const TYPE_CFG = {
  theory:   { label: 'Theory & RAG', color: '#4F8EF7', bg: 'rgba(79,142,247,0.12)'  },
  coding:   { label: 'Python Lab',   color: '#A78BFA', bg: 'rgba(167,139,250,0.12)' },
  scenario: { label: 'Case Study',   color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
}

// ─── COMPLETE 30-LAB SYLLABUS (10 + 10 + 10) ──────────────────────────────────
export const MODULES_DATA = {
  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 1: DATA SCIENTIST (Elo 820 – 1100) · Starting User Elo = 850
  // ═══════════════════════════════════════════════════════════════════════════
  data_scientist: [
    {
      id: 1,
      taskId: 'ds_1',
      task_elo: 820,
      title: 'Python for Data Science',
      type: 'theory',
      dur: '45 min',
      xp: 200,
      status: 'active',
      summary: 'Python is the core language for Data Science due to its clean syntax and rich ecosystem. Key structures include Lists, Dictionaries, List Comprehensions, and Aggregation Functions.',
      keyTopics: ['List Comprehensions', 'Dictionaries & Hash Maps', 'Lambda & Aggregation Functions'],
      hint: 'Use [s for s in sales if s > 100], then sum() and len() to compute total_rev and avg_rev.',
      starterCode: `# Level 1 · Module 1: Python for Data Science (Elo 820)
# Task:
# 1. Filter sales strictly greater than 100 into 'high_sales'
# 2. Compute 'total_rev' (sum of high_sales) and 'avg_rev' (average)

sales = [85, 140, 210, 60, 175, 95, 310]

# TODO: Replace with your logic
high_sales = []
total_rev = 0
avg_rev = 0.0

print("High Value Sales:", high_sales)
print(f"Total Revenue: {total_rev}, Average: {avg_rev:.2f}")`,
      testScript: `assert high_sales == [140, 210, 175, 310], f"Expected [140, 210, 175, 310], got {high_sales}"
assert total_rev == 835, f"Expected total_rev=835, got {total_rev}"
assert abs(float(avg_rev) - 208.75) < 0.01, f"Expected avg_rev=208.75, got {avg_rev}"`,
    },
    {
      id: 2,
      taskId: 'ds_2',
      task_elo: 850,
      title: 'Array & Matrix Normalization Lab',
      type: 'coding',
      dur: '60 min',
      xp: 250,
      status: 'active',
      summary: 'Vectorized array operations and Min-Max feature scaling bring numeric features into a uniform [0, 1] range for machine learning.',
      keyTopics: ['1D & 2D Arrays', 'Min-Max Normalization', 'Dot Product Logic'],
      hint: 'Compute round((x - min_val) / (max_val - min_val), 2) for each x in dataset.',
      starterCode: `# Level 1 · Module 2: Min-Max Normalization Lab (Elo 850)
# Task: Scale 'dataset' values into [0, 1] using Min-Max Normalization into 'normalized'.

dataset = [15, 30, 45, 60, 75, 90]
min_val = min(dataset)
max_val = max(dataset)

# TODO: Compute Min-Max normalized list (rounded to 2 decimals)
normalized = []

print("Normalized (0 to 1):", normalized)`,
      testScript: `assert len(normalized) == 6, "normalized must contain 6 values"
assert [round(float(v), 2) for v in normalized] == [0.0, 0.2, 0.4, 0.6, 0.8, 1.0], f"Incorrect scaling: {normalized}"`,
    },
    {
      id: 3,
      taskId: 'ds_3',
      task_elo: 880,
      title: 'Statistical Analysis & Distributions',
      type: 'theory',
      dur: '50 min',
      xp: 250,
      status: 'active',
      summary: 'Descriptive statistics summarize central tendency (Mean, Median) and dispersion (Variance, Standard Deviation) to detect anomalies.',
      keyTopics: ['Mean, Median & Mode', 'Variance & Standard Deviation', 'Outlier Detection via Z-Score'],
      hint: 'Population variance = sum((x - mean) ** 2 for x in readings) / len(readings); std_dev = variance ** 0.5.',
      starterCode: `# Level 1 · Module 3: Statistical Analysis in Python (Elo 880)
# Task: Compute population 'mean', 'variance', and 'std_dev' of sensor readings.

readings = [12.5, 14.2, 13.8, 15.0, 13.1, 14.8, 13.9]

# TODO: Compute mean, variance, and std_dev
mean = 0.0
variance = 0.0
std_dev = 0.0

print(f"Mean: {mean:.2f}, Variance: {variance:.4f}, Std Dev: {std_dev:.4f}")`,
      testScript: `assert abs(float(mean) - 13.9) < 0.01, f"Expected mean ~13.9, got {mean}"
assert abs(float(variance) - 0.6743) < 0.01, f"Expected variance ~0.6743, got {variance}"
assert abs(float(std_dev) - 0.8211) < 0.01, f"Expected std_dev ~0.8211, got {std_dev}"`,
    },
    {
      id: 4,
      taskId: 'ds_4',
      task_elo: 910,
      title: 'EDA & Data Cleaning Case Study',
      type: 'scenario',
      dur: '75 min',
      xp: 350,
      status: 'active',
      summary: 'Exploratory Data Analysis (EDA) handles missing values through imputation and removes corrupted sensor outliers before model training.',
      keyTopics: ['Missing Value Imputation', 'Removing Corrupted Outliers', 'Data Quality Checks'],
      hint: 'Compute mean_score from values where x is not None and x >= 0, then replace None with mean_score and drop values < 0.',
      starterCode: `# Level 1 · Module 4: EDA & Data Cleaning Case Study (Elo 910)
# Task:
# 1. Compute 'mean_score' of valid non-negative numbers (rounded to 1 decimal)
# 2. Build 'cleaned_data': remove negative outliers and impute None with mean_score

raw_data = [78, 85, None, 92, -999, 88, None, 79, 95]

# TODO: Clean dataset
mean_score = 0.0
cleaned_data = []

print("Cleaned Dataset:", cleaned_data)`,
      testScript: `assert abs(float(mean_score) - 86.2) < 0.2, f"Expected mean_score ~86.2, got {mean_score}"
assert len(cleaned_data) == 8, f"Expected 8 items after dropping -999, got {len(cleaned_data)}"
assert all(x is not None and x >= 0 for x in cleaned_data), "cleaned_data still contains None or negative values"`,
    },
    {
      id: 5,
      taskId: 'ds_5',
      task_elo: 940,
      title: 'Supervised Learning: Linear Regression',
      type: 'theory',
      dur: '55 min',
      xp: 350,
      status: 'active',
      summary: 'Linear Regression fits y = m*x + b using Ordinary Least Squares (OLS) to minimize Mean Squared Error between predictions and targets.',
      keyTopics: ['Features (X) vs Target (Y)', 'OLS Slope & Intercept', 'Mean Squared Error (MSE)'],
      hint: 'm = sum((xi - mx)*(yi - my)) / sum((xi - mx)**2); b = my - m*mx; pred_6 = m*6 + b.',
      starterCode: `# Level 1 · Module 5: Linear Regression From Scratch (Elo 940)
# Task: Fit y = m*x + b via OLS and compute slope 'm', intercept 'b', and 'pred_6' for x = 6.

x = [1, 2, 3, 4, 5]
y = [2.2, 4.1, 6.0, 8.1, 9.9]

# TODO: Calculate m, b, and pred_6
m = 0.0
b = 0.0
pred_6 = 0.0

print(f"y = {m:.2f}x + {b:.2f} -> pred(6) = {pred_6:.2f}")`,
      testScript: `assert abs(float(m) - 1.94) < 0.05, f"Expected slope m ~1.94, got {m}"
assert abs(float(b) - 0.24) < 0.05, f"Expected intercept b ~0.24, got {b}"
assert abs(float(pred_6) - 11.88) < 0.1, f"Expected pred_6 ~11.88, got {pred_6}"`,
    },
    {
      id: 6,
      taskId: 'ds_6',
      task_elo: 970,
      title: 'Customer Churn Prediction Case Study',
      type: 'scenario',
      dur: '80 min',
      xp: 450,
      status: 'active',
      summary: 'Customer Churn modeling identifies at-risk subscribers using engagement thresholds, support call volume, and retention rates.',
      keyTopics: ['Risk Scoring Heuristics', 'Binary Thresholds', 'Churn Rate KPI'],
      hint: 'Filter names where usage_hrs < 20 and support_calls > 3, then compute (len(high_risk) / len(customers)) * 100.',
      starterCode: `# Level 1 · Module 6: Customer Churn Risk Scoring (Elo 970)
# Task:
# 1. Collect names with usage_hrs < 20 AND support_calls > 3 into 'high_risk'
# 2. Compute percentage 'churn_rate'

customers = [
    {"name": "Ali",   "usage_hrs": 45, "support_calls": 1},
    {"name": "Sara",  "usage_hrs": 12, "support_calls": 5},
    {"name": "Usman", "usage_hrs": 8,  "support_calls": 4},
    {"name": "Zain",  "usage_hrs": 60, "support_calls": 0},
]

# TODO: Compute high_risk and churn_rate
high_risk = []
churn_rate = 0.0

print("High Risk:", high_risk, f"| Churn Rate: {churn_rate:.1f}%")`,
      testScript: `assert set(high_risk) == {"Sara", "Usman"}, f"Expected Sara and Usman, got {high_risk}"
assert abs(float(churn_rate) - 50.0) < 0.1, f"Expected churn_rate=50.0, got {churn_rate}"`,
    },
    {
      id: 7,
      taskId: 'ds_7',
      task_elo: 1000,
      title: 'Unsupervised Learning & Clustering',
      type: 'theory',
      dur: '50 min',
      xp: 350,
      status: 'active',
      summary: 'Unsupervised clustering groups unlabeled points by assigning each observation to its nearest cluster centroid via distance minimization.',
      keyTopics: ['Labeled vs Unlabeled Data', 'Euclidean Distance', 'Centroid Assignment'],
      hint: 'If abs(s - centroid_low) < abs(s - centroid_high), append to cluster_A, else cluster_B.',
      starterCode: `# Level 1 · Module 7: Nearest Centroid Assignment (Elo 1000)
# Task: Assign each score in 'scores' to 'cluster_A' (closer to 18) or 'cluster_B' (closer to 85).

scores = [15, 18, 22, 80, 85, 92]
centroid_low = 18
centroid_high = 85

cluster_A = []
cluster_B = []

# TODO: Assign scores to nearest cluster

print("Cluster A:", cluster_A, "| Cluster B:", cluster_B)`,
      testScript: `assert cluster_A == [15, 18, 22], f"Expected cluster_A=[15, 18, 22], got {cluster_A}"
assert cluster_B == [80, 85, 92], f"Expected cluster_B=[80, 85, 92], got {cluster_B}"`,
    },
    {
      id: 8,
      taskId: 'ds_8',
      task_elo: 1030,
      title: 'K-Means Centroid Update Lab',
      type: 'coding',
      dur: '65 min',
      xp: 400,
      status: 'active',
      summary: 'In each K-Means iteration, centroids move to the arithmetic mean of all points currently assigned to their cluster until convergence.',
      keyTopics: ['Centroid Update Step', 'Inertia & WCSS', 'Iterative Convergence'],
      hint: 'Each updated centroid is sum(cluster) / len(cluster).',
      starterCode: `# Level 1 · Module 8: K-Means Centroid Update Lab (Elo 1030)
# Task: Compute updated centroids 'new_c1' and 'new_c2' as the mean of each cluster.

cluster_1 = [12, 15, 19, 14, 20]
cluster_2 = [75, 82, 88, 79, 91]

# TODO: Calculate updated centroids
new_c1 = 0.0
new_c2 = 0.0

print(f"Centroid 1: {new_c1:.2f} | Centroid 2: {new_c2:.2f}")`,
      testScript: `assert abs(float(new_c1) - 16.0) < 0.01, f"Expected new_c1=16.0, got {new_c1}"
assert abs(float(new_c2) - 83.0) < 0.01, f"Expected new_c2=83.0, got {new_c2}"`,
    },
    {
      id: 9,
      taskId: 'ds_9',
      task_elo: 1060,
      title: 'Recommendation Engine Case Study',
      type: 'scenario',
      dur: '90 min',
      xp: 550,
      status: 'active',
      summary: 'Content-based recommendation engines compare user and item feature vectors using Cosine Similarity to rank the most relevant courses.',
      keyTopics: ['Content-Based Filtering', 'Cosine Similarity', 'Top-N Ranking'],
      hint: 'Cosine similarity = dot(v1, v2) / (||v1|| * ||v2||).',
      starterCode: `# Level 1 · Module 9: Course Recommendation Engine (Elo 1060)
# Task: Implement cosine_sim(v1, v2) and compute 'sim_ds' and 'sim_web'.

def cosine_sim(v1, v2):
    # TODO: Return dot product divided by product of vector magnitudes
    return 0.0

user_profile = [1, 1, 0, 1]
course_ds    = [1, 1, 0, 1]
course_web   = [0, 0, 1, 0]

sim_ds  = cosine_sim(user_profile, course_ds)
sim_web = cosine_sim(user_profile, course_web)

print("Match DS:", sim_ds, "| Match Web:", sim_web)`,
      testScript: `assert abs(float(sim_ds) - 1.0) < 0.01, f"Expected sim_ds=1.0, got {sim_ds}"
assert abs(float(sim_web) - 0.0) < 0.01, f"Expected sim_web=0.0, got {sim_web}"`,
    },
    {
      id: 10,
      taskId: 'ds_10',
      task_elo: 1100,
      title: 'Model Evaluation & Capstone',
      type: 'coding',
      dur: '90 min',
      xp: 700,
      status: 'active',
      summary: 'Classification models must be evaluated with Accuracy, Precision, Recall, and F1-Score to avoid misleading results on imbalanced datasets.',
      keyTopics: ['Confusion Matrix', 'Precision vs Recall', 'F1-Score Harmonic Mean'],
      hint: 'Precision = TP/(TP+FP), Recall = TP/(TP+FN), F1 = 2*P*R/(P+R).',
      starterCode: `# Level 1 · Module 10: Model Evaluation Capstone (Elo 1100)
# Task: Compute accuracy, precision, recall, and f1_score (decimals between 0 and 1).

TP, FP, FN, TN = 85, 10, 15, 90

# TODO: Compute all 4 metrics
accuracy  = 0.0
precision = 0.0
recall    = 0.0
f1_score  = 0.0

print(f"Acc: {accuracy:.2%}, Prec: {precision:.2%}, Rec: {recall:.2%}, F1: {f1_score:.2%}")`,
      testScript: `assert abs(float(accuracy) - 0.875) < 0.01, f"Expected accuracy=0.875, got {accuracy}"
assert abs(float(precision) - 0.8947) < 0.01, f"Expected precision ~0.8947, got {precision}"
assert abs(float(recall) - 0.85) < 0.01, f"Expected recall=0.85, got {recall}"
assert abs(float(f1_score) - 0.8718) < 0.01, f"Expected f1_score ~0.8718, got {f1_score}"`,
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 2: ML ENGINEER (Elo 1130 – 1400)
  // ═══════════════════════════════════════════════════════════════════════════
  ml_engineer: [
    {
      id: 101,
      taskId: 'ml_101',
      task_elo: 1130,
      title: 'Neural Network Foundations',
      type: 'theory',
      dur: '60 min',
      xp: 350,
      status: 'active',
      summary: 'Artificial neurons compute a weighted sum plus bias and pass the linear output through non-linear activations like ReLU.',
      keyTopics: ['Weights & Biases', 'ReLU Activation', 'Forward Propagation'],
      hint: 'z = sum(i * w for i, w in zip(inputs, weights)) + bias; relu_output = max(0, z).',
      starterCode: `# Level 2 · ML Track 1: Single Neuron Forward Pass (Elo 1130)
# Task: Compute weighted sum 'z' (with bias) and ReLU output 'relu_output'.

inputs  = [2.0, -1.5, 3.0]
weights = [0.8, 0.4, -0.2]
bias    = 0.5

# TODO: Compute z and relu_output
z = 0.0
relu_output = 0.0

print(f"z = {z:.2f}, ReLU = {relu_output:.2f}")`,
      testScript: `assert abs(float(z) - 0.9) < 0.01, f"Expected z=0.9, got {z}"
assert abs(float(relu_output) - 0.9) < 0.01, f"Expected relu_output=0.9, got {relu_output}"`,
    },
    {
      id: 102,
      taskId: 'ml_102',
      task_elo: 1160,
      title: 'Gradient Descent Optimizer Lab',
      type: 'coding',
      dur: '70 min',
      xp: 450,
      status: 'active',
      summary: 'Gradient Descent iteratively updates weights opposite to the loss gradient scaled by the learning rate.',
      keyTopics: ['Learning Rate', 'Loss Derivatives', 'Convergence'],
      hint: 'For f(w) = (w - 5)^2, grad = 2 * (w - 5). Update w = w - learning_rate * grad for 5 epochs.',
      starterCode: `# Level 2 · ML Track 2: Gradient Descent Optimization (Elo 1160)
# Task: Minimize f(w) = (w - 5)^2 for 5 epochs starting at w = 0.0 with learning_rate = 0.2.

w = 0.0
learning_rate = 0.2
loss = (w - 5) ** 2

# TODO: Run 5 epochs updating 'w' and 'loss'

print(f"Final w = {w:.4f}, loss = {loss:.4f}")`,
      testScript: `assert abs(float(w) - 4.6112) < 0.02, f"Expected w ~4.6112 after 5 epochs, got {w}"
assert float(loss) < 0.2, f"Expected loss < 0.2, got {loss}"`,
    },
    {
      id: 103,
      taskId: 'ml_103',
      task_elo: 1190,
      title: 'Train/Test Split & Feature Scaling',
      type: 'coding',
      dur: '65 min',
      xp: 450,
      status: 'active',
      summary: 'Split data before fitting scalers to eliminate data leakage. StandardScaler centers training features to mean 0 and unit variance.',
      keyTopics: ['Preventing Data Leakage', 'train_test_split', 'StandardScaler'],
      hint: 'Split with test_size=0.2, random_state=42; fit_transform X_train, then transform X_test.',
      starterCode: `# Level 2 · ML Track 3: Leakage-Free Feature Scaling (Elo 1190)
# Task: Split X, y (test_size=0.2, random_state=42) and standardize with StandardScaler.
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

X = np.array([[10, 200], [20, 400], [30, 600], [40, 800], [50, 1000],
              [60, 1200], [70, 1400], [80, 1600], [90, 1800], [100, 2000]], dtype=float)
y = np.array([0, 0, 0, 0, 0, 1, 1, 1, 1, 1])

# TODO: Compute X_train_scaled and X_test_scaled
X_train_scaled = None
X_test_scaled = None

print("Train shape:", None if X_train_scaled is None else X_train_scaled.shape)`,
      testScript: `assert X_train_scaled is not None and X_test_scaled is not None, "Compute both scaled splits"
assert X_train_scaled.shape == (8, 2) and X_test_scaled.shape == (2, 2), "Unexpected split shapes"
assert abs(float(X_train_scaled.mean())) < 1e-6, "Scaled training mean should be ~0.0"`,
    },
    {
      id: 104,
      taskId: 'ml_104',
      task_elo: 1220,
      title: 'Logistic Regression Classifier Lab',
      type: 'coding',
      dur: '70 min',
      xp: 500,
      status: 'active',
      summary: 'Logistic Regression maps linear features through a sigmoid curve for fast, interpretable binary classification.',
      keyTopics: ['Sigmoid Probability', 'Decision Boundary', 'Accuracy Scoring'],
      hint: 'Fit LogisticRegression() on X, y; evaluate accuracy_score(y, model.predict(X)); predict [[9.0]][0].',
      starterCode: `# Level 2 · ML Track 4: Logistic Regression Classifier (Elo 1220)
# Task: Train LogisticRegression 'model', compute training 'accuracy', and predict 'pred_9hrs' for 9.0 hrs.
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

X = np.array([[1.0], [2.0], [2.5], [3.0], [6.5], [7.0], [8.0], [9.5]])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])

# TODO: Fit model, compute accuracy, and predict pred_9hrs
model = None
accuracy = 0.0
pred_9hrs = None

print(f"Accuracy: {accuracy:.2f}, Pred(9 hrs): {pred_9hrs}")`,
      testScript: `assert model is not None, "Train a LogisticRegression model"
assert float(accuracy) >= 0.85, f"Expected accuracy >= 0.85, got {accuracy}"
assert int(pred_9hrs) == 1, f"Expected pred_9hrs=1, got {pred_9hrs}"`,
    },
    {
      id: 105,
      taskId: 'ml_105',
      task_elo: 1250,
      title: 'Decision Tree & Overfitting Control',
      type: 'coding',
      dur: '75 min',
      xp: 550,
      status: 'active',
      summary: 'Decision Trees split feature space via Gini Impurity or Entropy. Limiting max_depth regularizes trees against overfitting.',
      keyTopics: ['Gini Impurity', 'max_depth Regularization', 'Non-Linear Splits'],
      hint: 'Use DecisionTreeClassifier(max_depth=2, random_state=42).fit(X, y) and compute accuracy.',
      starterCode: `# Level 2 · ML Track 5: Regularized Decision Tree (Elo 1250)
# Task: Fit DecisionTreeClassifier(max_depth=2, random_state=42) as 'tree_model' and compute 'accuracy'.
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

X = np.array([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3],
              [7, 8], [8, 7], [9, 8], [8, 9], [7, 9]])
y = np.array([0, 0, 0, 0, 0, 1, 1, 1, 1, 1])

# TODO: Fit tree_model and compute accuracy
tree_model = None
accuracy = 0.0

print(f"Tree Accuracy: {accuracy:.2f}")`,
      testScript: `assert tree_model is not None, "Fit a DecisionTreeClassifier"
assert tree_model.get_depth() <= 2, f"Tree depth must be <= 2, got {tree_model.get_depth()}"
assert float(accuracy) >= 0.85, f"Expected accuracy >= 0.85, got {accuracy}"
assert int(tree_model.predict([[8, 8]])[0]) == 1, "Failed prediction on class 1 point"`,
    },
    {
      id: 106,
      taskId: 'ml_106',
      task_elo: 1280,
      title: 'K-Fold Cross-Validation Lab',
      type: 'theory',
      dur: '70 min',
      xp: 550,
      status: 'active',
      summary: 'K-Fold Cross-Validation partitions data into K rotating validation folds to obtain a low-variance generalization estimate.',
      keyTopics: ['Stratified K-Fold', 'Bias-Variance Tradeoff', 'cross_val_score'],
      hint: 'scores = cross_val_score(LogisticRegression(), X, y, cv=4); mean_cv_acc = float(scores.mean()).',
      starterCode: `# Level 2 · ML Track 6: 4-Fold Cross-Validation (Elo 1280)
# Task: Run 4-fold cross_val_score with LogisticRegression to compute 'scores' and 'mean_cv_acc'.
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

X = np.array([[1], [2], [2.5], [3], [3.5], [4], [7], [7.5], [8], [8.5], [9], [10]])
y = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1])

# TODO: Compute 4-fold CV scores and mean_cv_acc
scores = None
mean_cv_acc = 0.0

print("CV Scores:", scores, f"| Mean: {mean_cv_acc:.2f}")`,
      testScript: `assert scores is not None and len(scores) == 4, "Expected 4 cross-validation fold scores"
assert float(mean_cv_acc) >= 0.8, f"Expected mean_cv_acc >= 0.8, got {mean_cv_acc}"`,
    },
    {
      id: 107,
      taskId: 'ml_107',
      task_elo: 1310,
      title: 'Hyperparameter Tuning (GridSearchCV)',
      type: 'coding',
      dur: '80 min',
      xp: 600,
      status: 'active',
      summary: 'GridSearchCV exhaustively evaluates hyperparameter combinations using cross-validation to select optimal model settings automatically.',
      keyTopics: ['Parameter Grids', 'Automated Model Selection', 'best_params_ & best_score_'],
      hint: 'Fit GridSearchCV(DecisionTreeClassifier(random_state=42), {"max_depth": [1, 2, 3]}, cv=3) on X, y.',
      starterCode: `# Level 2 · ML Track 7: Hyperparameter GridSearchCV (Elo 1310)
# Task: Tune DecisionTreeClassifier max_depth in [1, 2, 3] with 3-fold CV.
#       Store 'best_depth' and 'best_score'.
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV

X = np.array([[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [1, 3],
              [7, 7], [7, 8], [8, 7], [8, 8], [9, 7], [7, 9]])
y = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1])

# TODO: Run GridSearchCV and extract best_depth and best_score
best_depth = None
best_score = 0.0

print(f"Best max_depth: {best_depth}, Best CV Score: {best_score:.2f}")`,
      testScript: `assert best_depth in [1, 2, 3], f"best_depth must be in [1, 2, 3], got {best_depth}"
assert float(best_score) >= 0.8, f"Expected best_score >= 0.8, got {best_score}"`,
    },
    {
      id: 108,
      taskId: 'ml_108',
      task_elo: 1340,
      title: 'Production Sklearn Pipeline Lab',
      type: 'coding',
      dur: '85 min',
      xp: 650,
      status: 'active',
      summary: 'Scikit-Learn Pipelines chain missing-value imputation, scaling, and ensemble modeling into one atomic, deployment-safe object.',
      keyTopics: ['SimpleImputer', 'Pipeline Chaining', 'RandomForestClassifier'],
      hint: 'Pipeline([("imp", SimpleImputer()), ("sc", StandardScaler()), ("clf", RandomForestClassifier(random_state=42))]).',
      starterCode: `# Level 2 · ML Track 8: End-to-End Sklearn Pipeline (Elo 1340)
# Task: Build & fit 'pipe' (SimpleImputer -> StandardScaler -> RandomForestClassifier)
#       and compute training accuracy 'train_acc'.
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier

X = np.array([[1.0, 2.0], [np.nan, 1.5], [2.0, 3.0], [1.5, np.nan],
              [8.0, 9.0], [9.0, 8.5], [np.nan, 9.5], [8.5, 8.0]])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])

# TODO: Build and fit 'pipe', then compute 'train_acc'
pipe = None
train_acc = 0.0

print(f"Pipeline Accuracy: {train_acc:.2f}")`,
      testScript: `assert pipe is not None and hasattr(pipe, "predict"), "pipe must be a fitted sklearn Pipeline"
assert float(train_acc) >= 0.85, f"Expected train_acc >= 0.85, got {train_acc}"
assert int(pipe.predict([[9.0, 9.0]])[0]) == 1, "Pipeline failed prediction on clean sample"`,
    },
    {
      id: 109,
      taskId: 'ml_109',
      task_elo: 1370,
      title: 'Feature Importance & Interpretability',
      type: 'scenario',
      dur: '80 min',
      xp: 650,
      status: 'active',
      summary: 'Tree-based ensembles expose feature_importances_ so ML Engineers can audit which signals drive production predictions.',
      keyTopics: ['Gini Feature Importance', 'Signal vs Noise Audit', 'Model Explainability'],
      hint: 'Fit RandomForestClassifier(n_estimators=20, random_state=42) on X, y; get importances = clf.feature_importances_ and int(np.argmax(importances)).',
      starterCode: `# Level 2 · ML Track 9: Feature Importance Audit (Elo 1370)
# Task: Fit RandomForestClassifier(n_estimators=20, random_state=42), store
#       'importances' and index 'top_feature_idx' of the strongest predictive feature.
import numpy as np
from sklearn.ensemble import RandomForestClassifier

# Column 1 separates classes cleanly; columns 0 and 2 are noise
X = np.array([
    [1, 1.0, 2], [2, 2.0, 1], [1, 3.0, 2], [2, 4.0, 1],
    [1, 10.0, 2], [2, 11.0, 1], [1, 12.0, 2], [2, 13.0, 1],
])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])

# TODO: Compute importances and top_feature_idx
importances = None
top_feature_idx = -1

print("Importances:", importances, "| Top Feature Index:", top_feature_idx)`,
      testScript: `assert importances is not None and len(importances) == 3, "importances must have length 3"
assert int(top_feature_idx) == 1, f"Expected column 1 to be most important, got {top_feature_idx}"`,
    },
    {
      id: 110,
      taskId: 'ml_110',
      task_elo: 1400,
      title: 'MLOps Production SLA & Serving',
      type: 'scenario',
      dur: '90 min',
      xp: 750,
      status: 'active',
      summary: 'MLOps standardizes latency SLA monitoring, spike detection, and health gates for Dockerized ML inference services.',
      keyTopics: ['Latency SLA Checks', 'Tail Spike Monitoring', 'Automated Rollback Gates'],
      hint: 'avg_latency = sum(latencies_ms)/len(latencies_ms); p95_spike = max(latencies_ms); status = "HEALTHY" if avg_latency < 80 and p95_spike < 250 else "DEGRADED".',
      starterCode: `# Level 2 · ML Track 10: MLOps Production SLA Capstone (Elo 1400)
# Task: Compute 'avg_latency', 'p95_spike' (max), and 'status' ("HEALTHY" or "DEGRADED").

latencies_ms = [42, 38, 51, 47, 195, 44]

# TODO: Evaluate SLA (HEALTHY if avg_latency < 80 and p95_spike < 250)
avg_latency = 0.0
p95_spike = 0
status = ""

print(f"Avg Latency: {avg_latency:.1f} ms | Spike: {p95_spike} ms | Status: {status}")`,
      testScript: `assert abs(float(avg_latency) - 69.5) < 0.1, f"Expected avg_latency=69.5, got {avg_latency}"
assert int(p95_spike) == 195, f"Expected p95_spike=195, got {p95_spike}"
assert status == "HEALTHY", f"Expected HEALTHY, got {status}"`,
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 3: AI RESEARCHER (Elo 1430 – 1700)
  // ═══════════════════════════════════════════════════════════════════════════
  ai_researcher: [
    {
      id: 201,
      taskId: 'ai_201',
      task_elo: 1430,
      title: 'Self-Attention & Softmax Weights',
      type: 'theory',
      dur: '75 min',
      xp: 500,
      status: 'active',
      summary: 'Transformers normalize raw similarity logits into attention probability distributions summing to 1.0 using the Softmax function.',
      keyTopics: ['Logits to Probabilities', 'Softmax Normalization', 'Attention Weights'],
      hint: 'exp_scores = [math.exp(s) for s in scores]; divide each by sum(exp_scores).',
      starterCode: `# Level 3 · AI Research 1: Softmax Attention Weights (Elo 1430)
# Task: Convert raw attention 'scores' into Softmax probabilities in 'attention_weights'.
import math

scores = [2.0, 1.0, 0.1]

# TODO: Compute Softmax probabilities (rounded to 3 decimals)
attention_weights = []

print("Softmax Probabilities:", attention_weights)`,
      testScript: `assert len(attention_weights) == 3, "attention_weights must have 3 values"
assert abs(sum(attention_weights) - 1.0) < 0.01, f"Weights must sum to 1.0, got {sum(attention_weights)}"
assert abs(float(attention_weights[0]) - 0.659) < 0.01, f"Expected weight[0] ~0.659, got {attention_weights[0]}"`,
    },
    {
      id: 202,
      taskId: 'ai_202',
      task_elo: 1460,
      title: 'Tokenization & NLP Vocabulary Lab',
      type: 'coding',
      dur: '85 min',
      xp: 550,
      status: 'active',
      summary: 'NLP pipelines map raw text sequences into integer token IDs backed by a deterministic vocabulary index.',
      keyTopics: ['Whitespace Tokenization', 'Vocabulary Indexing', 'Sequence Encoding'],
      hint: 'vocab = {w: i for i, w in enumerate(sorted(set(tokens)))}; encoded = [vocab[w] for w in tokens].',
      starterCode: `# Level 3 · AI Research 2: Custom Tokenizer & Vocab Builder (Elo 1460)
# Task: Split 'corpus', build sorted unique 'vocab' (word -> int), and encode into 'encoded'.

corpus = "neuro adaptive learning empowers every student to master python"

# TODO: Build vocab and encoded list
vocab = {}
encoded = []

print("Vocab Size:", len(vocab), "| Encoded:", encoded)`,
      testScript: `expected_tokens = corpus.split()
assert len(vocab) == 9, f"Expected 9 unique tokens, got {len(vocab)}"
assert len(encoded) == 9, f"Expected 9 encoded IDs, got {len(encoded)}"
assert encoded == [vocab[w] for w in expected_tokens], "encoded IDs do not match vocab mapping"`,
    },
    {
      id: 203,
      taskId: 'ai_203',
      task_elo: 1490,
      title: 'Scaled Dot-Product Attention Lab',
      type: 'coding',
      dur: '95 min',
      xp: 650,
      status: 'active',
      summary: 'Implement Attention(Q, K, V) = softmax(Q @ K.T / sqrt(d_k)) @ V in NumPy to compute contextual value aggregations.',
      keyTopics: ['Q, K, V Projections', 'Sqrt(d_k) Scaling', 'Row-Wise Softmax'],
      hint: 'scaled = (Q @ K.T) / np.sqrt(Q.shape[-1]); exp_s = np.exp(scaled); weights = exp_s / exp_s.sum(axis=-1, keepdims=True); output = weights @ V.',
      starterCode: `# Level 3 · AI Research 3: Scaled Dot-Product Attention (Elo 1490)
# Task: Compute attention 'weights' and context 'output' = softmax(Q @ K.T / sqrt(d_k)) @ V.
import numpy as np

Q = np.array([[1.0, 0.0], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0]])
V = np.array([[10.0, 20.0], [30.0, 40.0]])

# TODO: Compute weights and output
weights = None
output = None

print("Weights:\n", weights, "\nOutput:\n", output)`,
      testScript: `assert weights is not None and output is not None, "Compute weights and output"
assert weights.shape == (2, 2) and output.shape == (2, 2), "Expected (2, 2) matrices"
assert np.allclose(weights.sum(axis=-1), [1.0, 1.0], atol=1e-4), "Each row of weights must sum to 1"
assert output[0, 0] < output[1, 0], "Query 0 should attend more to Value 0"`,
    },
    {
      id: 204,
      taskId: 'ai_204',
      task_elo: 1520,
      title: 'Multi-Head Attention Tensor Split',
      type: 'coding',
      dur: '90 min',
      xp: 650,
      status: 'active',
      summary: 'Multi-Head Attention reshapes embeddings of size (seq_len, d_model) into (num_heads, seq_len, d_k) so each head attends to a distinct subspace.',
      keyTopics: ['Tensor Reshaping', 'Head Dimension Splitting', 'Axis Transposition'],
      hint: 'Use X.reshape(seq_len, num_heads, d_k).transpose(1, 0, 2) where d_k = d_model // num_heads.',
      starterCode: `# Level 3 · AI Research 4: Multi-Head Tensor Split (Elo 1520)
# Task: Reshape X (seq_len=4, d_model=8) into 'heads' of shape (num_heads=2, seq_len=4, d_k=4).
import numpy as np

X = np.arange(32, dtype=float).reshape(4, 8)
num_heads = 2

# TODO: Split X into (2, 4, 4) attention heads
heads = None

print("Heads Shape:", None if heads is None else heads.shape)`,
      testScript: `assert heads is not None and heads.shape == (2, 4, 4), f"Expected shape (2, 4, 4), got {None if heads is None else heads.shape}"
assert np.allclose(heads[0, 0], X[0, :4]), "Head 0 slice does not match first 4 features"
assert np.allclose(heads[1, 0], X[0, 4:]), "Head 1 slice does not match last 4 features"`,
    },
    {
      id: 205,
      taskId: 'ai_205',
      task_elo: 1550,
      title: 'Sinusoidal Positional Encoding Lab',
      type: 'theory',
      dur: '90 min',
      xp: 700,
      status: 'active',
      summary: 'Because self-attention is permutation-invariant, Transformers inject token order using alternating sine and cosine frequencies.',
      keyTopics: ['Permutation Invariance', 'Sine/Cosine Frequencies', 'Position Injection'],
      hint: 'Even i: np.sin(pos / (10000 ** (i / d_model))); Odd i: np.cos(pos / (10000 ** ((i - 1) / d_model))).',
      starterCode: `# Level 3 · AI Research 5: Sinusoidal Positional Encoding (Elo 1550)
# Task: Compute 1D positional encoding vector 'pe' of length d_model=4 for token position pos=1.
import numpy as np

pos = 1
d_model = 4
pe = np.zeros(d_model)

# TODO: Fill pe[0..3] with alternating sin (even) and cos (odd)

print("Positional Encoding:", np.round(pe, 4))`,
      testScript: `assert pe.shape == (4,), f"Expected shape (4,), got {pe.shape}"
assert abs(float(pe[0]) - float(np.sin(1.0))) < 1e-3, f"pe[0] mismatch: {pe[0]}"
assert abs(float(pe[1]) - float(np.cos(1.0))) < 1e-3, f"pe[1] mismatch: {pe[1]}"
assert abs(float(pe[2]) - float(np.sin(0.01))) < 1e-3, f"pe[2] mismatch: {pe[2]}"`,
    },
    {
      id: 206,
      taskId: 'ai_206',
      task_elo: 1580,
      title: 'Layer Normalization From Scratch',
      type: 'coding',
      dur: '85 min',
      xp: 700,
      status: 'active',
      summary: 'LayerNorm stabilizes deep Transformer training by normalizing activations across the feature dimension for each token independently.',
      keyTopics: ['Feature-Axis Normalization', 'Epsilon Stability', 'Gradient Flow'],
      hint: 'mean = X.mean(axis=-1, keepdims=True); var = X.var(axis=-1, keepdims=True); normed = (X - mean) / np.sqrt(var + eps).',
      starterCode: `# Level 3 · AI Research 6: Layer Normalization (Elo 1580)
# Task: Apply row-wise LayerNorm with eps=1e-5 to X and store result in 'normed'.
import numpy as np

X = np.array([[2.0, 4.0, 6.0, 8.0],
              [10.0, 20.0, 30.0, 40.0]])
eps = 1e-5

# TODO: Compute row-wise LayerNorm
normed = None

print("LayerNorm Output:\n", normed)`,
      testScript: `assert normed is not None and normed.shape == (2, 4), "normed must have shape (2, 4)"
assert np.allclose(normed.mean(axis=-1), [0.0, 0.0], atol=1e-4), "Each normalized row must have mean ~0"
assert np.allclose(normed.std(axis=-1), [1.0, 1.0], atol=1e-2), "Each normalized row must have std ~1"`,
    },
    {
      id: 207,
      taskId: 'ai_207',
      task_elo: 1610,
      title: 'Vector RAG Semantic Retriever',
      type: 'scenario',
      dur: '95 min',
      xp: 750,
      status: 'active',
      summary: 'Retrieval-Augmented Generation searches dense embedding spaces via Cosine Similarity to ground LLM responses in verified curriculum notes.',
      keyTopics: ['Dense Embeddings', 'Cosine Similarity Search', 'Hallucination Grounding'],
      hint: 'Normalize doc_embeddings rows and query_vec, take dot product, and pick int(np.argmax(similarities)).',
      starterCode: `# Level 3 · AI Research 7: Vector RAG Retriever (Elo 1610)
# Task: Compute cosine 'similarities' and find 'best_doc_idx' matching query_vec.
import numpy as np

docs = [
    "Docker isolates Python sandboxes with memory and network caps.",
    "Elo ratings adapt task difficulty to learner performance.",
    "Convolutional Neural Networks classify hand-drawn kids sketches."
]

doc_embeddings = np.array([
    [0.9, 0.1, 0.0],
    [0.1, 0.95, 0.1],
    [0.0, 0.1, 0.92]
])
query_vec = np.array([0.08, 0.98, 0.05])

# TODO: Compute similarities and best_doc_idx
similarities = None
best_doc_idx = -1

print("Best Match:", docs[best_doc_idx] if best_doc_idx >= 0 else "None")`,
      testScript: `assert similarities is not None and len(similarities) == 3, "Compute similarities for all 3 docs"
assert int(best_doc_idx) == 1, f"Expected best_doc_idx=1, got {best_doc_idx}"`,
    },
    {
      id: 208,
      taskId: 'ai_208',
      task_elo: 1640,
      title: 'Top-K Semantic Re-Ranking Lab',
      type: 'coding',
      dur: '95 min',
      xp: 800,
      status: 'active',
      summary: 'Production RAG pipelines retrieve the Top-K highest-scoring chunks sorted in descending relevance order before building the LLM prompt.',
      keyTopics: ['Top-K Retrieval', 'Argsort Descending', 'Context Window Budgeting'],
      hint: 'Compute cosine similarity for all 5 rows, then take np.argsort(sims)[::-1][:2].tolist().',
      starterCode: `# Level 3 · AI Research 8: Top-K RAG Re-Ranker (Elo 1640)
# Task: Return 'top_k_indices' (list of top 2 doc indices in descending cosine similarity order).
import numpy as np

doc_embeddings = np.array([
    [0.85, 0.50, 0.05],  # idx 0 (2nd best)
    [0.10, 0.05, 0.99],  # idx 1
    [0.05, 0.98, 0.10],  # idx 2
    [0.96, 0.25, 0.02],  # idx 3 (1st best)
    [0.20, 0.10, 0.95],  # idx 4
])
query_vec = np.array([0.95, 0.30, 0.02])

# TODO: Compute Top-2 document indices in descending order
top_k_indices = []

print("Top-2 Retrieved Indices:", top_k_indices)`,
      testScript: `assert list(top_k_indices) == [3, 0], f"Expected [3, 0], got {top_k_indices}"`,
    },
    {
      id: 209,
      taskId: 'ai_209',
      task_elo: 1670,
      title: 'RAG Faithfulness & Hallucination Audit',
      type: 'scenario',
      dur: '100 min',
      xp: 850,
      status: 'active',
      summary: 'Faithfulness evaluation measures what fraction of an LLM response is grounded in the retrieved context to automatically flag hallucinations.',
      keyTopics: ['Context Grounding', 'Lexical Overlap Precision', 'Hallucination Thresholds'],
      hint: 'Split both strings into lowercase sets; grounded_ratio = len(ans_set & ctx_set) / len(ans_set); is_hallucinated = grounded_ratio < 0.6.',
      starterCode: `# Level 3 · AI Research 9: RAG Hallucination Detector (Elo 1670)
# Task: Compute token overlap 'grounded_ratio' (0..1) and boolean 'is_hallucinated' (< 0.6).

retrieved_context = "docker isolates python code with memory limit and zero internet access"
generated_answer  = "docker isolates python code with zero internet"

# TODO: Compute grounded_ratio and is_hallucinated
grounded_ratio = 0.0
is_hallucinated = True

print(f"Grounded Ratio: {grounded_ratio:.2%}, Hallucinated: {is_hallucinated}")`,
      testScript: `assert abs(float(grounded_ratio) - 1.0) < 0.01, f"Expected grounded_ratio=1.0, got {grounded_ratio}"
assert is_hallucinated is False, f"Expected is_hallucinated=False, got {is_hallucinated}"`,
    },
    {
      id: 210,
      taskId: 'ai_210',
      task_elo: 1700,
      title: 'Transformer Residual Block Capstone',
      type: 'coding',
      dur: '120 min',
      xp: 1000,
      status: 'active',
      summary: 'Every Transformer layer wraps its sublayers with an Add & Norm residual block: LayerNorm(x + Sublayer(x)) to preserve gradient highways.',
      keyTopics: ['Skip Connections', 'Add & Norm Architecture', 'Deep Transformer Stability'],
      hint: 'residual = x + attn_out; block_out = (residual - residual.mean()) / np.sqrt(residual.var() + eps).',
      starterCode: `# Level 3 · AI Research 10: Transformer Add & Norm Capstone (Elo 1700)
# Task: Compute residual = x + attn_out and apply LayerNorm (eps=1e-5) to produce 'block_out'.
import numpy as np

x        = np.array([1.0, 2.0, 3.0, 4.0])
attn_out = np.array([0.5, -0.5, 0.5, -0.5])
eps = 1e-5

# TODO: Compute Add & Norm 'block_out'
block_out = None

print("Transformer Block Output:", block_out)`,
      testScript: `assert block_out is not None and block_out.shape == (4,), "block_out must have shape (4,)"
assert abs(float(block_out.mean())) < 1e-4, f"Expected mean ~0, got {block_out.mean()}"
assert abs(float(block_out[0]) - (-1.0)) < 1e-2 and abs(float(block_out[3]) - 1.0) < 1e-2, f"Unexpected values: {block_out}"`,
    },
  ],
}

export const SKILL_DATA = [
  { skill: 'Python',        A: 88 },
  { skill: 'ML Theory',     A: 74 },
  { skill: 'Statistics',    A: 79 },
  { skill: 'Data Cleaning', A: 82 },
  { skill: 'Algorithms',    A: 71 },
  { skill: 'Deep Learning', A: 64 },
]

export const ACTIVITY_DATA = [
  { day: 'Mon', xp: 150 },
  { day: 'Tue', xp: 340 },
  { day: 'Wed', xp: 220 },
  { day: 'Thu', xp: 520 },
  { day: 'Fri', xp: 390 },
  { day: 'Sat', xp: 450 },
  { day: 'Sun', xp: 280 },
]

export const PROJECTS = [
  { id: 1, title: 'Recommendation System',      tech: ['Python', 'Cosine Sim', 'RAG'],     level: 'Level 1', xp: 1200, dur: '4–6 hr', accent: '#4F8EF7' },
  { id: 2, title: 'Production Sklearn MLOps',   tech: ['Scikit-Learn', 'CV', 'Pipelines'], level: 'Level 2', xp: 1800, dur: '6–8 hr', accent: '#A78BFA' },
  { id: 3, title: 'Mini-Transformer & RAG',     tech: ['NumPy', 'Attention', 'Vector DB'], level: 'Level 3', xp: 2200, dur: '6–8 hr', accent: '#F472B6' },
]

export const ACHIEVEMENTS_DATA = [
  { title: 'First Steps',    desc: 'Complete your first Python module',    xp: 200,  done: false, accent: '#34D399', iconName: 'CheckCircle2' },
  { title: 'Speed Demon',    desc: 'Finish 5 coding labs in one week',     xp: 500,  done: false, accent: '#4F8EF7', iconName: 'Zap'          },
  { title: 'Perfectionist',  desc: 'Pass 3 sandbox tasks without hints',   xp: 750,  done: false, accent: '#A78BFA', iconName: 'Star'         },
  { title: 'Builder Tier',   desc: 'Climb from 850 to 950+ Elo Rating',    xp: 1000, done: false, accent: '#F59E0B', iconName: 'Clock'        },
  { title: 'RAG Scholar',    desc: 'Master 5 AI Theory modules via RAG',   xp: 800,  done: false, accent: '#F472B6', iconName: 'Users'        },
  { title: 'AI Master',      desc: 'Reach 1600+ Elo in Level 3 Track',     xp: 2000, done: false, accent: '#6366F1', iconName: 'Brain'        },
]

export const NAV_ITEMS = [
  { id: 'overview',     label: 'Overview',      iconName: 'LayoutDashboard' },
  { id: 'learning',     label: 'Learning Path', iconName: 'GitMerge'        },
  { id: 'workspace',    label: 'AI Workspace',  iconName: 'Terminal'        },
  { id: 'chat',         label: 'AI Chat',       iconName: 'MessageSquare'   },
  { id: 'analytics',    label: 'Analytics',     iconName: 'BarChart3'       },
  { id: 'achievements', label: 'Achievements',  iconName: 'Trophy'          },
]

export const MILESTONES = [
  { label: 'Tasks Completed', value: 0, max: 30, color: '#4F8EF7' },
  { label: 'Level 1 Labs',    value: 0, max: 10, color: '#34D399' },
  { label: 'Level 2 Labs',    value: 0, max: 10, color: '#A78BFA' },
  { label: 'Level 3 Labs',    value: 0, max: 10, color: '#F472B6' },
]

