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

// ─── CAREER TRACKS ────────────────────────────────────────────────────────────
export const CAREER_TRACKS = [
  {
    id: 'data_scientist', title: 'Data Scientist', level: 'Intermediate',
    accent: '#4F8EF7', iconName: 'Database',
    description: 'Master Python data analysis, machine learning, and statistical modeling.',
    skills: ['Python', 'Data Analysis', 'Machine Learning', 'Statistics'],
    progress: 64, totalModules: 10, doneModules: 6,
  },
  {
    id: 'ml_engineer', title: 'ML Engineer', level: 'Advanced',
    accent: '#A78BFA', iconName: 'Cpu',
    description: 'Build, optimize, and deploy production-ready ML pipelines in Python.',
    skills: ['Neural Networks', 'Feature Eng', 'MLOps', 'Evaluation'],
    progress: 40, totalModules: 6, doneModules: 2,
  },
  {
    id: 'ai_researcher', title: 'AI Researcher', level: 'Expert',
    accent: '#F472B6', iconName: 'Brain',
    description: 'Explore deep learning algorithms, attention mechanisms, and NLP.',
    skills: ['Deep Learning', 'Transformers', 'NLP', 'Algorithms'],
    progress: 25, totalModules: 4, doneModules: 1,
  },
]

export const TYPE_CFG = {
  theory:   { label: 'Theory & RAG', color: '#4F8EF7', bg: 'rgba(79,142,247,0.12)'  },
  coding:   { label: 'Python Lab',   color: '#A78BFA', bg: 'rgba(167,139,250,0.12)' },
  scenario: { label: 'Case Study',   color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
}

// ─── COMPLETE PRO WORLD SYLLABUS & PYTHON STARTER CODES ──────────────────────
export const MODULES_DATA = {
  data_scientist: [
    {
      id: 1,
      title: 'Python for Data Science',
      type: 'theory',
      dur: '45 min',
      xp: 200,
      status: 'done',
      summary: 'Python is the core language for Data Science due to its clean syntax and rich ecosystem. Key structures include Lists, Dictionaries, List Comprehensions, and Functions for transforming raw data into structured insights.',
      keyTopics: ['List Comprehensions', 'Dictionaries & Hash Maps', 'Lambda & Aggregation Functions'],
      starterCode: `# Module 1: Python for Data Science
# Task: Filter sales above 100 and calculate total and average revenue.

sales = [85, 140, 210, 60, 175, 95, 310]
high_sales = [s for s in sales if s > 100]

total_rev = sum(high_sales)
avg_rev = total_rev / len(high_sales)

print("High Value Sales:", high_sales)
print(f"Total Revenue: {total_rev}")
print(f"Average High Sale: {avg_rev:.2f}")`
    },
    {
      id: 2,
      title: 'Array & Matrix Operations Lab',
      type: 'coding',
      dur: '60 min',
      xp: 350,
      status: 'done',
      summary: 'Vectorized array operations and matrix transformations form the backbone of numerical computing in Python.',
      keyTopics: ['1D & 2D Arrays', 'Min-Max Normalization', 'Dot Product Logic'],
      starterCode: `# Module 2: Array & Matrix Operations Lab
# Task: Normalize the dataset values between 0 and 1 using Min-Max Scaling.

dataset = [15, 30, 45, 60, 75, 90]
min_val = min(dataset)
max_val = max(dataset)

normalized = [round((x - min_val) / (max_val - min_val), 2) for x in dataset]
print("Original Data:", dataset)
print("Normalized (0 to 1):", normalized)`
    },
    {
      id: 3,
      title: 'Statistical Analysis & Distributions',
      type: 'theory',
      dur: '50 min',
      xp: 250,
      status: 'done',
      summary: 'Descriptive statistics summarize central tendency (Mean, Median) and dispersion (Variance, Standard Deviation). Understanding Z-scores helps detect anomalies in real-world datasets.',
      keyTopics: ['Mean, Median & Mode', 'Variance & Standard Deviation', 'Outlier Detection via Z-Score'],
      starterCode: `# Module 3: Statistical Analysis in Python
# Task: Compute the Mean, Variance, and Standard Deviation of sensor readings.

readings = [12.5, 14.2, 13.8, 15.0, 13.1, 14.8, 13.9]
n = len(readings)
mean = sum(readings) / n

variance = sum((x - mean) ** 2 for x in readings) / n
std_dev = variance ** 0.5

print(f"Mean: {mean:.2f}")
print(f"Variance: {variance:.4f}")
print(f"Standard Deviation: {std_dev:.4f}")`
    },
    {
      id: 4,
      title: 'EDA & Data Cleaning Case Study',
      type: 'scenario',
      dur: '90 min',
      xp: 500,
      status: 'done',
      summary: 'Exploratory Data Analysis (EDA) involves handling missing values, removing corrupted sensor outliers, and preparing clean features before training machine learning models.',
      keyTopics: ['Handling Missing Values (Imputation)', 'Removing Corrupted Outliers', 'Feature Summary'],
      starterCode: `# Module 4: EDA & Data Cleaning Case Study
# Task: Replace None values with the mean of valid scores and remove negative errors.

raw_data = [78, 85, None, 92, -999, 88, None, 79, 95]

# Step 1: Filter valid positive numbers to compute mean
valid_scores = [x for x in raw_data if x is not None and x >= 0]
mean_score = round(sum(valid_scores) / len(valid_scores), 1)

# Step 2: Impute None with mean_score and drop negative outliers
cleaned_data = [mean_score if x is None else x for x in raw_data if x is None or x >= 0]

print("Cleaned Dataset:", cleaned_data)
print("Imputed Value Used:", mean_score)`
    },
    {
      id: 5,
      title: 'Supervised Learning: Regression',
      type: 'theory',
      dur: '55 min',
      xp: 300,
      status: 'done',
      summary: 'Supervised learning maps input features (X) to known target labels (Y). Linear Regression fits a line y = m*x + b by minimizing Mean Squared Error (MSE).',
      keyTopics: ['Features (X) vs Target (Y)', 'Ordinary Least Squares (Slope & Intercept)', 'Mean Squared Error (MSE)'],
      starterCode: `# Module 5: Linear Regression From Scratch
# Task: Fit a simple linear regression line (y = m*x + b) and predict for x = 6.

x = [1, 2, 3, 4, 5]
y = [2.2, 4.1, 6.0, 8.1, 9.9]

mean_x = sum(x) / len(x)
mean_y = sum(y) / len(y)

# Calculate slope (m) and intercept (b)
num = sum((x[i] - mean_x) * (y[i] - mean_y) for i in range(len(x)))
den = sum((x[i] - mean_x) ** 2 for i in range(len(x)))
m = num / den
b = mean_y - m * mean_x

pred_6 = m * 6 + b
print(f"Model Formula: y = {m:.2f}x + {b:.2f}")
print(f"Prediction for x=6: {pred_6:.2f}")`
    },
    {
      id: 6,
      title: 'Customer Churn Prediction Case Study',
      type: 'scenario',
      dur: '120 min',
      xp: 700,
      status: 'done',
      summary: 'Customer Churn prediction identifies users likely to cancel a subscription based on usage frequency, support tickets, and tenure.',
      keyTopics: ['Risk Scoring Heuristic', 'Binary Classification Thresholds', 'Confusion Matrix Metrics'],
      starterCode: `# Module 6: Customer Churn Risk Scoring
# Task: Flag customers with high support calls (>3) and low usage (<20 hrs) as High Churn Risk.

customers = [
    {"name": "Ali",   "usage_hrs": 45, "support_calls": 1},
    {"name": "Sara",  "usage_hrs": 12, "support_calls": 5},
    {"name": "Usman", "usage_hrs": 8,  "support_calls": 4},
    {"name": "Zain",  "usage_hrs": 60, "support_calls": 0},
]

high_risk = [c["name"] for c in customers if c["usage_hrs"] < 20 and c["support_calls"] > 3]
print("High Churn Risk Customers:", high_risk)
print(f"Churn Rate: {(len(high_risk) / len(customers)) * 100:.1f}%")`
    },
    {
      id: 7,
      title: 'Unsupervised Learning & Clustering',
      type: 'theory',
      dur: '50 min',
      xp: 300,
      status: 'active',
      summary: 'Unsupervised learning discovers hidden patterns in unlabeled data. K-Means Clustering groups data points into K clusters by iteratively updating cluster centroids and minimizing Euclidean distance.',
      keyTopics: ['Labeled vs Unlabeled Data', 'Euclidean Distance Formula', 'K-Means Centroid Convergence'],
      starterCode: `# Module 7: Unsupervised Learning — Euclidean Distance & Centroid Assignment
# Task: Assign each customer spending score to the nearest cluster centroid.

scores = [15, 18, 22, 80, 85, 92]
centroid_low = 18
centroid_high = 85

cluster_A = []
cluster_B = []

for s in scores:
    if abs(s - centroid_low) < abs(s - centroid_high):
        cluster_A.append(s)
    else:
        cluster_B.append(s)

print("Budget Segment (Cluster A):", cluster_A)
print("Premium Segment (Cluster B):", cluster_B)`
    },
    {
      id: 8,
      title: 'K-Means Clustering Python Lab',
      type: 'coding',
      dur: '70 min',
      xp: 400,
      status: 'active',
      summary: 'Implement a 1D K-Means iteration in Python by assigning points to the closest centroid and recalculating the new centroid means.',
      keyTopics: ['Cluster Assignment Step', 'Centroid Update Step', 'Inertia & WCSS'],
      starterCode: `# Module 8: K-Means Centroid Update Lab
# Task: Given two clusters, compute their updated centroids (means).

cluster_1 = [12, 15, 19, 14, 20]
cluster_2 = [75, 82, 88, 79, 91]

new_c1 = sum(cluster_1) / len(cluster_1)
new_c2 = sum(cluster_2) / len(cluster_2)

print(f"Updated Centroid 1: {new_c1:.2f}")
print(f"Updated Centroid 2: {new_c2:.2f}")`
    },
    {
      id: 9,
      title: 'Recommendation Engine Case Study',
      type: 'scenario',
      dur: '120 min',
      xp: 600,
      status: 'active',
      summary: 'Recommendation systems use Cosine Similarity and Collaborative Filtering to suggest relevant courses or products based on user interest vectors.',
      keyTopics: ['Content-Based Filtering', 'Cosine Similarity', 'Top-N Ranking'],
      starterCode: `# Module 9: Course Recommendation Engine (Cosine Similarity)
# Task: Calculate similarity between User Interests and two AI courses.

def cosine_sim(v1, v2):
    dot = sum(a * b for a, b in zip(v1, v2))
    mag1 = sum(a * a for a in v1) ** 0.5
    mag2 = sum(b * b for b in v2) ** 0.5
    return round(dot / (mag1 * mag2), 3)

user_profile = [1, 1, 0, 1]   # Likes Python, ML, not Web, likes Math
course_ds    = [1, 1, 0, 1]   # Data Science Track
course_web   = [0, 0, 1, 0]   # Web Design Track

print("Match with Data Science:", cosine_sim(user_profile, course_ds))
print("Match with Web Design:", cosine_sim(user_profile, course_web))`
    },
    {
      id: 10,
      title: 'Model Evaluation & Capstone',
      type: 'coding',
      dur: '90 min',
      xp: 800,
      status: 'active',
      summary: 'Evaluate classification models using Accuracy, Precision, Recall, and F1-Score to ensure balanced performance on imbalanced datasets.',
      keyTopics: ['Precision vs Recall', 'F1-Score Harmonic Mean', 'Production Validation'],
      starterCode: `# Module 10: Model Evaluation Metrics (Precision, Recall, F1)
# Task: Compute Accuracy, Precision, Recall, and F1-Score from confusion matrix counts.

TP, FP, FN, TN = 85, 10, 15, 90

accuracy  = (TP + TN) / (TP + FP + FN + TN)
precision = TP / (TP + FP)
recall    = TP / (TP + FN)
f1_score  = 2 * (precision * recall) / (precision + recall)

print(f"Accuracy:  {accuracy:.2%}")
print(f"Precision: {precision:.2%}")
print(f"Recall:    {recall:.2%}")
print(f"F1-Score:  {f1_score:.2%}")`
    },
  ],

  ml_engineer: [
    {
      id: 101,
      title: 'Neural Network Foundations',
      type: 'theory',
      dur: '60 min',
      xp: 300,
      status: 'done',
      summary: 'Artificial Neural Networks compute weighted sums of inputs plus a bias term, passing the result through non-linear activation functions like ReLU or Sigmoid.',
      keyTopics: ['Weights & Biases', 'ReLU & Sigmoid Activations', 'Forward Propagation'],
      starterCode: `# ML Track 1: Single Neuron Forward Pass with ReLU
inputs  = [2.0, -1.5, 3.0]
weights = [0.8, 0.4, -0.2]
bias    = 0.5

z = sum(i * w for i, w in zip(inputs, weights)) + bias
relu_output = max(0, z)

print(f"Linear Output (z): {z:.2f}")
print(f"ReLU Activated Output: {relu_output:.2f}")`
    },
    {
      id: 102,
      title: 'Gradient Descent Optimizer Lab',
      type: 'coding',
      dur: '75 min',
      xp: 450,
      status: 'active',
      summary: 'Gradient Descent iteratively updates model parameters in the opposite direction of the loss gradient using a learning rate (alpha).',
      keyTopics: ['Learning Rate Tuning', 'Loss Function Derivatives', 'Convergence Check'],
      starterCode: `# ML Track 2: Gradient Descent Optimization
# Task: Minimize loss f(w) = (w - 5)^2 starting from w = 0.

w = 0.0
learning_rate = 0.2

for epoch in range(1, 6):
    grad = 2 * (w - 5)
    w = w - learning_rate * grad
    loss = (w - 5) ** 2
    print(f"Epoch {epoch}: weight = {w:.3f}, loss = {loss:.4f}")`
    },
    {
      id: 103,
      title: 'MLOps & Model Serving Pipeline',
      type: 'scenario',
      dur: '90 min',
      xp: 600,
      status: 'active',
      summary: 'MLOps standardizes model validation, latency monitoring, and automated drift detection before deploying models into Dockerized production containers.',
      keyTopics: ['Latency SLA Checks', 'Data Drift Detection', 'Automated Rollback'],
      starterCode: `# ML Track 3: MLOps Production Health Check
latencies_ms = [42, 38, 51, 47, 195, 44]
avg_latency = sum(latencies_ms) / len(latencies_ms)
p95_spike = max(latencies_ms)

status = "HEALTHY" if avg_latency < 80 and p95_spike < 250 else "DEGRADED"
print(f"Average Inference Latency: {avg_latency:.1f} ms")
print(f"Pipeline Status: {status}")`
    },
  ],

  ai_researcher: [
    {
      id: 201,
      title: 'Self-Attention & Transformers',
      type: 'theory',
      dur: '90 min',
      xp: 450,
      status: 'done',
      summary: 'The Transformer architecture relies on Scaled Dot-Product Attention: computing attention weights from Query (Q), Key (K), and Value (V) vectors using Softmax normalization.',
      keyTopics: ['Query, Key, Value Vectors', 'Softmax Normalization', 'Contextual Embeddings'],
      starterCode: `# AI Research Track 1: Softmax Attention Weights in Python
import math

scores = [2.0, 1.0, 0.1]
exp_scores = [math.exp(s) for s in scores]
sum_exp = sum(exp_scores)

attention_weights = [round(e / sum_exp, 3) for e in exp_scores]
print("Raw Attention Scores:", scores)
print("Softmax Probabilities:", attention_weights)
print("Sum of Weights:", sum(attention_weights))`
    },
    {
      id: 202,
      title: 'Tokenization & NLP Embeddings Lab',
      type: 'coding',
      dur: '120 min',
      xp: 700,
      status: 'active',
      summary: 'Natural Language Processing pipelines convert raw text into numerical token IDs and dense vector representations for semantic retrieval (RAG).',
      keyTopics: ['Vocabulary Indexing', 'Bag-of-Words Encoding', 'Semantic Retrieval'],
      starterCode: `# AI Research Track 2: Custom Tokenizer & Vocabulary Builder
corpus = "neuro adaptive learning empowers every student to master python"
tokens = corpus.split()

vocab = {word: idx for idx, word in enumerate(sorted(set(tokens)))}
encoded = [vocab[w] for w in tokens]

print("Vocabulary Map:", vocab)
print("Encoded Token IDs:", encoded)`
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
  { id: 1, title: 'Recommendation System',      tech: ['Python', 'Cosine Sim', 'RAG'],     level: 'Intermediate', xp: 1200, dur: '4–6 hr', accent: '#4F8EF7' },
  { id: 2, title: 'Customer Churn Predictor',   tech: ['Python', 'Classification', 'EDA'], level: 'Advanced',     xp: 1800, dur: '6–8 hr', accent: '#A78BFA' },
  { id: 3, title: 'NLP Tokenizer & Attention',  tech: ['Python', 'Transformers', 'Math'],  level: 'Advanced',     xp: 1600, dur: '5–7 hr', accent: '#34D399' },
]

export const ACHIEVEMENTS_DATA = [
  { title: 'First Steps',    desc: 'Complete your first Python module',    xp: 200,  done: true,  accent: '#34D399', iconName: 'CheckCircle2' },
  { title: 'Speed Demon',    desc: 'Finish 5 coding labs in one week',     xp: 500,  done: true,  accent: '#4F8EF7', iconName: 'Zap'          },
  { title: 'Perfectionist',  desc: 'Pass 3 sandbox tasks without errors',  xp: 750,  done: true,  accent: '#A78BFA', iconName: 'Star'         },
  { title: 'Marathon Coder', desc: '10 hours of Python practice logged',   xp: 1000, done: false, accent: '#F59E0B', iconName: 'Clock'        },
  { title: 'RAG Scholar',    desc: 'Master 5 AI Theory modules via RAG',   xp: 800,  done: true,  accent: '#F472B6', iconName: 'Users'        },
  { title: 'Deep Dive',      desc: 'Complete a full Pro Career track',     xp: 2000, done: false, accent: '#6366F1', iconName: 'Brain'        },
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
  { label: 'Tasks Completed', value: 18, max: 25,  color: '#4F8EF7' },
  { label: 'Hours Logged',    value: 42, max: 50,  color: '#A78BFA' },
  { label: 'Skills Mastered', value: 9,  max: 12,  color: '#34D399' },
  { label: 'RAG Queries',     value: 64, max: 100, color: '#F59E0B' },
]