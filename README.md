# dtdlab-demo

Demo flows cho **DTDLab** — chủ yếu là HTML static pages để test UI/UX và luồng tích hợp.

## Mục đích

- Test các luồng giao diện người dùng
- Demo tích hợp Jira, API, agent workflows
- Prototype nhanh trước khi đưa vào production

## Cấu trúc

```
dtdlab-demo/
├── index.html        # Trang chính / landing
├── flows/            # Các luồng demo theo tính năng
│   └── ...
└── assets/           # CSS, JS, images
    └── ...
```

## Cách dùng

Clone về và mở trực tiếp bằng trình duyệt — không cần build step.

```bash
git clone https://github.com/duytu-git/dtdlab-demo.git
cd dtdlab-demo
open index.html
```
