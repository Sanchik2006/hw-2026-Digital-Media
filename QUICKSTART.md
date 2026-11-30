获取仓库代码后:
## 1. 后端 配置+启动
在项目根目录执行:
```bash
python -m venv .venv
```
### (1)创建虚拟环境
mac/linux：
```bash
source .venv/bin/activate
```
windows：
```powershell
.\.venv\Scripts\Activate.ps1
```
### (2)安装Python依赖
```bash
python -m pip install -r requirements.txt
```
### (3) 启动后端api
```bash
python -m uvicorn api.main:app --reload
```
可访问http://127.0.0.1:8000/docs查看后端调试页面

## 2.前端 配置+启动
新建一个终端，从项目根目录进入前端目录：
```bash
cd frontend
npm install
```
### (1)配置环境变量
在frontend目录创建.env.local文件，复制.env.example中内容并填入
### (2)启动前端
```bash
npm run dev
```
访问http://localhost:3000即可