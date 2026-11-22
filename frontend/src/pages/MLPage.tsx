import { Fragment, useState } from "react";
import { Icon } from "../components/Layout";

export default function MLPage() {
  const [model, setModel] = useState("SVM");
  const matrix =
    model === "SVM"
      ? [
          [842, 42, 16],
          [55, 263, 32],
          [21, 37, 392],
        ]
      : model === "Naive Bayes"
        ? [
            [801, 72, 27],
            [84, 221, 45],
            [38, 53, 359],
          ]
        : [
            [829, 51, 20],
            [62, 251, 37],
            [25, 41, 384],
          ];
  return (
    <main className="page-shell inner-page ml-page">
      <section className="ml-hero">
        <div>
          <span className="section-kicker">THỰC NGHIỆM MACHINE LEARNING</span>
          <h1>
            Đánh giá hiệu quả mô hình
            <br />
            <em>phân loại cảm xúc</em>
          </h1>
          <p>
            So sánh các thuật toán Machine Learning trên tập dữ liệu đánh giá quán ăn tiếng Việt.
          </p>
        </div>
        <div className="ml-illustration">
          <Icon name="flask" size={54} />
          <span className="node n1">+</span>
          <span className="node n2">01</span>
          <span className="node n3">Aa</span>
        </div>
      </section>
      <section className="dataset-strip card">
        <div>
          <span className="dataset-icon">
            <Icon name="users" />
          </span>
          <p>
            <small>Tổng số mẫu</small>
            <b>12.500</b>
          </p>
        </div>
        <div>
          <p>
            <small>Tập huấn luyện</small>
            <b>
              10.000 <em>80%</em>
            </b>
          </p>
        </div>
        <div>
          <p>
            <small>Tập kiểm thử</small>
            <b>
              2.500 <em>20%</em>
            </b>
          </p>
        </div>
        <div className="class-count">
          <p>
            <small>Ba lớp cảm xúc</small>
            <span>
              <i className="green" />
              7.420
            </span>
            <span>
              <i className="yellow" />
              2.860
            </span>
            <span>
              <i className="red" />
              2.220
            </span>
          </p>
        </div>
      </section>
      <div className="ml-grid">
        <section className="card performance-table">
          <div className="card-title">
            <div>
              <span className="section-kicker">SO SÁNH HIỆU NĂNG</span>
              <h2>Kết quả trên tập kiểm thử</h2>
            </div>
            <span className="sim-badge">Kết quả mô phỏng</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mô hình</th>
                  <th>Accuracy</th>
                  <th>Macro F1</th>
                  <th>Precision</th>
                  <th>Recall</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="model-dot nb" />
                    Naive Bayes
                  </td>
                  <td>84,7%</td>
                  <td>82,3%</td>
                  <td>83,1%</td>
                  <td>81,9%</td>
                </tr>
                <tr className="best">
                  <td>
                    <span className="model-dot svm" />
                    SVM <small>Hiệu quả cao nhất</small>
                  </td>
                  <td>
                    <b>91,2%</b>
                  </td>
                  <td>
                    <b>89,8%</b>
                  </td>
                  <td>90,4%</td>
                  <td>89,3%</td>
                </tr>
                <tr>
                  <td>
                    <span className="model-dot lr" />
                    Logistic Regression
                  </td>
                  <td>88,9%</td>
                  <td>87,1%</td>
                  <td>87,8%</td>
                  <td>86,6%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="card compare-chart">
          <div className="card-title">
            <div>
              <span className="section-kicker">TRỰC QUAN</span>
              <h2>Accuracy & Macro F1</h2>
            </div>
          </div>
          <div className="grouped-bars">
            {[
              ["NB", 84.7, 82.3],
              ["SVM", 91.2, 89.8],
              ["LR", 88.9, 87.1],
            ].map((x) => (
              <div key={x[0]}>
                <div className="bar-pair">
                  <i style={{ height: `${Number(x[1]) - 55}%` }} />
                  <i style={{ height: `${Number(x[2]) - 55}%` }} />
                </div>
                <span>{x[0]}</span>
              </div>
            ))}
          </div>
          <div className="bar-legend">
            <span>
              <i />
              Accuracy
            </span>
            <span>
              <i />
              Macro F1
            </span>
          </div>
        </section>
        <section className="card matrix-card">
          <div className="card-title">
            <div>
              <span className="section-kicker">CONFUSION MATRIX</span>
              <h2>Chi tiết dự đoán theo lớp</h2>
            </div>
            <select
              aria-label="Chọn mô hình"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              <option>Naive Bayes</option>
              <option>SVM</option>
              <option>Logistic Regression</option>
            </select>
          </div>
          <div className="matrix-layout">
            <div className="axis-y">Nhãn thực tế</div>
            <div className="matrix">
              <span />
              <b>Tích cực</b>
              <b>Trung lập</b>
              <b>Tiêu cực</b>
              {matrix.map((row, i) => (
                <Fragment key={i}>
                  {<b key={`l${i}`}>{["Tích cực", "Trung lập", "Tiêu cực"][i]}</b>}
                  {row.map((v, j) => (
                    <i
                      key={`${i}${j}`}
                      className={i === j ? "diag" : ""}
                      style={{ opacity: i === j ? 0.55 + v / 2000 : 0.15 + v / 500 }}
                    >
                      {v}
                    </i>
                  ))}
                </Fragment>
              ))}
            </div>
            <div className="axis-x">Nhãn dự đoán</div>
          </div>
        </section>
        <section className="card conclusion">
          <span className="conclusion-icon">
            <Icon name="check" size={25} />
          </span>
          <div>
            <span className="section-kicker">KẾT LUẬN THỰC NGHIỆM</span>
            <h2>SVM cho kết quả nổi bật trên bộ dữ liệu mô phỏng</h2>
            <p>
              Trong kết quả minh họa này, SVM đạt Accuracy 91,2% và Macro F1 89,8%, thể hiện sự cân
              bằng tốt giữa ba lớp cảm xúc. Kết luận cần được cập nhật theo kết quả huấn luyện thực
              tế.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
