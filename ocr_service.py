import os
import base64
import asyncio
import json
from pathlib import Path
from typing import List, Dict, Optional
from dataclasses import dataclass
from enum import Enum
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

try:
    import fitz
    FITZ_AVAILABLE = True
except ImportError:
    FITZ_AVAILABLE = False
    fitz = None


class ModelProvider(Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GOOGLE = "google"
    MOONSHOT = "moonshot"
    QWEN = "qwen"
    DEEPSEEK = "deepseek"
    DOUBAO = "doubao"
    ZHIPU = "zhipu"
    MINIMAX = "minimax"
    STEP = "step"


@dataclass
class ModelConfig:
    provider: ModelProvider
    api_key: str
    model_id: str
    api_base: Optional[str] = None
    max_tokens: int = 4000


class PDFProcessor:
    @staticmethod
    def pdf_to_images(pdf_path: str) -> List[Dict]:
        if not FITZ_AVAILABLE:
            raise ImportError("PyMuPDF未安装，请运行: pip install pymupdf")

        doc = fitz.open(pdf_path)
        pages_data = []

        for page_num in range(len(doc)):
            page = doc[page_num]
            zoom = 2.0
            mat = fitz.Matrix(zoom, zoom)
            pix = page.get_pixmap(matrix=mat)
            img_bytes = pix.tobytes("png")
            img_base64 = base64.b64encode(img_bytes).decode('utf-8')
            pages_data.append({
                "page": page_num + 1,
                "image_base64": img_base64,
                "image_data_url": f"data:image/png;base64,{img_base64}"
            })

        doc.close()
        return pages_data


class VisionService:
    LANG_MAP = {
        "zh": "中文", "en": "英文", "fr": "法文", "de": "德文",
        "es": "西班牙文", "ja": "日文", "ru": "俄文", "ko": "韩文",
        "la": "拉丁文", "el": "希腊文", "ar": "阿拉伯文", "auto": "自动检测"
    }

    def __init__(self, model_config: ModelConfig):
        self.config = model_config
        self.provider = model_config.provider

    def _build_prompt(self, source_lang: str, target_lang: str) -> str:
        src_name = self.LANG_MAP.get(source_lang, source_lang)
        tgt_name = self.LANG_MAP.get(target_lang, target_lang)
        return f"""你是一位专业的历史文献翻译专家。请仔细识别这张历史文献图片中的文字内容，并将{src_name}翻译成准确的{tgt_name}现代汉语。

请严格按以下JSON格式返回，不要添加任何其他内容：
{{
    "original_text": "识别出的原文（保持原有格式）",
    "translated_text": "翻译后的现代汉语"
}}"""

    async def process_page(self, image_base64: str, page_num: int, source_lang: str, target_lang: str) -> Dict:
        prompt = self._build_prompt(source_lang, target_lang)

        if self.provider == ModelProvider.OPENAI:
            return await self._call_openai(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.ANTHROPIC:
            return await self._call_anthropic(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.GOOGLE:
            return await self._call_google(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.DOUBAO:
            return await self._call_doubao(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.QWEN:
            return await self._call_qwen(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.DEEPSEEK:
            return await self._call_deepseek(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.ZHIPU:
            return await self._call_zhipu(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.MINIMAX:
            return await self._call_minimax(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.MOONSHOT:
            return await self._call_moonshot(image_base64, page_num, prompt)
        elif self.provider == ModelProvider.STEP:
            return await self._call_step(image_base64, page_num, prompt)
        else:
            return {"original": f"【第{page_num}页】不支持该模型", "translated": ""}

    async def _call_openai(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base)
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except ImportError:
            return {"original": f"【第{page}页】请安装 openai: pip install openai", "translated": ""}
        except Exception as e:
            return {"original": f"【第{page}页】OpenAI错误", "translated": str(e)}

    async def _call_anthropic(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from anthropic import Anthropic
            client = Anthropic(api_key=self.config.api_key)
            msg = await asyncio.to_thread(
                client.messages.create,
                model=self.config.model_id,
                max_tokens=self.config.max_tokens,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": img_b64}}
                ]}]
            )
            return self._parse(msg.content[0].text, page)
        except ImportError:
            return {"original": f"【第{page}页】请安装 anthropic: pip install anthropic", "translated": ""}
        except Exception as e:
            return {"original": f"【第{page}页】Anthropic错误", "translated": str(e)}

    async def _call_google(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            import google.generativeai as genai
            genai.configure(api_key=self.config.api_key, api_endpoint=self.config.api_base)
            model = genai.GenerativeModel(self.config.model_id)
            resp = await asyncio.to_thread(
                model.generate_content,
                [prompt, {"mime_type": "image/png", "data": base64.b64decode(img_b64)}]
            )
            return self._parse(resp.text, page)
        except ImportError:
            return {"original": f"【第{page}页】请安装 google-generativeai: pip install google-generativeai", "translated": ""}
        except Exception as e:
            return {"original": f"【第{page}页】Google错误", "translated": str(e)}

    async def _call_doubao(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://ark.cn-beijing.volces.com/api/v3")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】Doubao错误", "translated": str(e)}

    async def _call_qwen(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://dashscope.aliyuncs.com/compatible-mode/v1")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】Qwen错误", "translated": str(e)}

    async def _call_deepseek(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://api.deepseek.com/v1")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】DeepSeek错误", "translated": str(e)}

    async def _call_zhipu(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://open.bigmodel.cn/api/paas/v4")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】智谱错误", "translated": str(e)}

    async def _call_minimax(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://api.minimax.chat/v1")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】MiniMax错误", "translated": str(e)}

    async def _call_moonshot(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://api.moonshot.cn/v1")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】Moonshot错误", "translated": str(e)}

    async def _call_step(self, img_b64: str, page: int, prompt: str) -> Dict:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.config.api_key, base_url=self.config.api_base or "https://api.stepfun.com/v1")
            resp = await asyncio.to_thread(
                client.chat.completions.create,
                model=self.config.model_id,
                messages=[{"role": "user", "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]}],
                max_tokens=self.config.max_tokens
            )
            return self._parse(resp.choices[0].message.content, page)
        except Exception as e:
            return {"original": f"【第{page}页】Step错误", "translated": str(e)}

    def _parse(self, content: str, page: int) -> Dict:
        try:
            text = content.strip()
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            text = text.strip()
            data = json.loads(text)
            return {
                "original": data.get("original_text", f"【第{page}页】原文"),
                "translated": data.get("translated_text", f"【第{page}页】翻译")
            }
        except:
            return {
                "original": f"【第{page}页】解析失败",
                "translated": content[:1000] if content else "无内容"
            }


app = FastAPI(title="史料翻译服务 v4.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

TEMP_DIR = Path("./temp_uploads")
TEMP_DIR.mkdir(parents=True, exist_ok=True)


@app.post("/process_pdf")
async def process_pdf(
    file: UploadFile = File(...),
    source_lang: str = Form("la"),
    target_lang: str = Form("zh"),
    provider: str = Form("deepseek"),
    api_key: str = Form(""),
    model_id: str = Form("deepseek-chat"),
    api_base: str = Form("")
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="只支持 PDF 文件")

    if not FITZ_AVAILABLE:
        raise HTTPException(status_code=500, detail="PyMuPDF未安装，请先运行: pip install pymupdf")

    file_path = TEMP_DIR / file.filename
    try:
        with open(file_path, "wb") as f:
            f.write(await file.read())

        model_config = ModelConfig(
            provider=ModelProvider(provider),
            api_key=api_key,
            model_id=model_id,
            api_base=api_base if api_base else None
        )

        pages = PDFProcessor.pdf_to_images(str(file_path))
        vision = VisionService(model_config)
        results = []

        for page_info in pages:
            result = await vision.process_page(
                page_info["image_base64"],
                page_info["page"],
                source_lang,
                target_lang
            )
            results.append({
                "page": page_info["page"],
                "image": page_info["image_data_url"],
                "original": result["original"],
                "translated": result["translated"]
            })

        return JSONResponse(content={
            "success": True,
            "pages": results,
            "total_pages": len(results),
            "model_used": model_id
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if file_path.exists():
            file_path.unlink()


@app.get("/")
async def root():
    return {
        "message": "史料翻译服务 v4.0 运行中",
        "status": "ready",
        "fitz_installed": FITZ_AVAILABLE,
        "endpoints": {
            "POST /process_pdf": "上传PDF进行翻译"
        }
    }


@app.get("/health")
async def health():
    return {"status": "ok", "fitz": FITZ_AVAILABLE}


if __name__ == "__main__":
    print("=" * 50)
    print("史料翻译服务 v4.0 启动中...")
    print("=" * 50)
    if not FITZ_AVAILABLE:
        print("警告: PyMuPDF未安装！")
        print("请运行: pip install pymupdf")
        print("=" * 50)
    print("服务地址: http://localhost:8000")
    print("=" * 50)
    uvicorn.run(app, host="0.0.0.0", port=8000)