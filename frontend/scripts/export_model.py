"""Regenerate RetainIQ's portable model and anonymous group totals.
Run python frontend/scripts/export_model.py from the RetainIQ project root.
The published files contain no customer rows or identifiers.
"""
import sys
from pathlib import Path
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix

def export(csv_path, dest):
    df = pd.read_csv(csv_path)
    X = df.drop(columns=["customerID", "Churn"])
    y = df.Churn.eq("Yes").astype(int)
    A, B, c, d = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    nums = list(A.select_dtypes(include="number"))
    cats = [f for f in A if f not in nums]
    pre = ColumnTransformer([
        ("num", StandardScaler(), nums),
        ("cat", OneHotEncoder(handle_unknown="ignore"), cats)
    ])
    train = pre.fit_transform(A)
    clf = LogisticRegression(C=10, max_iter=1000).fit(train, c)
    matrix = confusion_matrix(d, clf.predict(pre.transform(B))).tolist()
    print("Test confusion matrix",matrix)
    if matrix != [[925,110],[165,209]]:
        raise ValueError("This run differs from the recorded test. Verify data, split and model settings.")
    # For a linear model, interventional SHAP = weight * (x - background mean).
    reference = pd.DataFrame(train).sample(100, random_state=42).mean().values
    scaler = pre.named_transformers_["num"]
    fields = [dict(field=k,mean=float(m),scale=float(s)) for k,m,s in zip(nums,scaler.mean_,scaler.scale_)]
    for key, values in zip(cats, pre.named_transformers_["cat"].categories_):
        fields.extend(dict(field=key,category=val) for val in values)
    assert len(fields) == 45
    for feature, weight, baseline in zip(fields, clf.coef_[0], reference):
        feature.update(weight=float(weight),reference=float(baseline))
    model = dict(intercept=float(clf.intercept_[0]), features=fields)
    def summarize(column):
        groups = df.assign(positive=y).groupby(column, observed=True).positive
        return [dict(label=str(name),count=int(len(g)),churned=int(g.sum())) for name,g in groups]
    groups = {f:summarize(f) for f in ["Contract","InternetService","PaymentMethod","TechSupport","OnlineSecurity","PaperlessBilling"]}
    for key in groups:
        groups[key].sort(key=lambda a:-a["count"])
    for step in [3,6,12]:
        intervals = [-1] + list(range(step,73,step))
        labs = [str(max(0,x+1))+"–"+str(x+step if x!=-1 else step) for x in intervals[:-1]]
        groups[str(step)] = summarize(pd.cut(df.tenure,intervals,labels=labs))
    analytics = dict(total_customers=len(y),churned_customers=int(y.sum()),retained_customers=int((1-y).sum()),
                     churn_rate=round(float(y.mean()*100),2),contract_churn={i["label"]:round(100*i["churned"]/i["count"],2) for i in groups["Contract"]})
    for name, data in [("model",model),("summary",dict(analytics=analytics,groups=groups))]:
        (dest/(name+".json")).write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n",encoding="utf-8")
    print(analytics)
if __name__ == "__main__":
    export(Path(sys.argv[1]) if len(sys.argv)>1 else Path("data/cleaned_data.csv"), Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[1]/"src")
