#!/usr/bin/env python3
"""
Enhanced Kannada OCR with Superior Column Detection and AI Enhancement
Combines the best column detection from the first code with AI text enhancement
"""

import os
import sys
import cv2
import numpy as np
import pytesseract
import fitz
from PIL import Image, ImageDraw
import re
import time
import requests
import json
from typing import List, Tuple, Dict
from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

# Import API key
try:
    from api import GEMINI_API_KEY
except ImportError:
    GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

class EnhancedKannadaOCR:
    def __init__(self):
        """Initialize enhanced OCR system"""
        print("Enhanced Kannada OCR with Superior Column Detection + AI Enhancement")
        print("=" * 70)
        
        # Create debug directories
        for dir_name in ['debug_enhancement', 'debug_annotations', 'debug_projections']:
            os.makedirs(dir_name, exist_ok=True)
        
        self.tesseract_config = r'--oem 3 --psm 6 -l kan'
        self.gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={GEMINI_API_KEY}"

        
        if GEMINI_API_KEY:
            print("✓ AI enhancement enabled")
        else:
            print("⚠ AI enhancement disabled (no API key)")

    def pdf_to_images(self, pdf_path: str) -> List[Image.Image]:
        """Convert PDF to high-resolution images"""
        try:
            doc = fitz.open(pdf_path)
            images = []
            print(f"Converting PDF ({len(doc)} pages)...")
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                pix = page.get_pixmap(matrix=fitz.Matrix(3.5, 3.5))
                img_data = pix.tobytes("png")
                image = Image.open(fitz.io.BytesIO(img_data))
                images.append(image)
                print(f"  Page {page_num + 1} converted")
            doc.close()
            return images
        except Exception as e:
            print(f"PDF conversion failed: {e}")
            return []

    def enhance_image_aggressively(self, image: Image.Image) -> Tuple[np.ndarray, np.ndarray]:
        """AGGRESSIVE image enhancement - using exact method from first code"""
        print("  Enhancing image (AGGRESSIVE mode)...")
        
        # Convert to numpy array
        img_array = np.array(image)
        if len(img_array.shape) == 3:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_array
        
        # Exact enhancement pipeline from first code
        # 1. Gamma correction
        gamma = 0.5
        gamma_corrected = np.power(gray / 255.0, gamma) * 255
        gamma_corrected = gamma_corrected.astype(np.uint8)
        
        # 2. Contrast stretching
        p2, p98 = np.percentile(gamma_corrected, (2, 98))
        stretched = cv2.convertScaleAbs(gamma_corrected, alpha=255/(p98-p2), beta=-p2*255/(p98-p2))
        
        # 3. Histogram equalization
        equalized = cv2.equalizeHist(stretched)
        
        # 4. CLAHE
        clahe = cv2.createCLAHE(clipLimit=8.0, tileGridSize=(8,8))
        clahe_enhanced = clahe.apply(equalized)
        
        # 5. Contrast boost
        alpha = 3.0
        beta = -100
        contrasted = cv2.convertScaleAbs(clahe_enhanced, alpha=alpha, beta=beta)
        
        # 6. Unsharp masking
        gaussian = cv2.GaussianBlur(contrasted, (0, 0), 2.0)
        unsharp = cv2.addWeighted(contrasted, 2.5, gaussian, -1.5, 0)
        unsharp = np.clip(unsharp, 0, 255).astype(np.uint8)
        
        # 7. Bilateral filter
        filtered = cv2.bilateralFilter(unsharp, 9, 80, 80)
        
        # 8. Morphological operations
        kernel_dilate = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 1))
        thickened = cv2.dilate(filtered, kernel_dilate, iterations=1)
        
        # 9. Multiple thresholding - exact from first code
        binary_methods = []
        
        # Otsu's method
        _, otsu_binary = cv2.threshold(thickened, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        binary_methods.append(("Otsu", otsu_binary))
        
        # Adaptive methods
        adaptive_gaussian = cv2.adaptiveThreshold(thickened, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 21, 5)
        binary_methods.append(("Adaptive-Gaussian", adaptive_gaussian))
        
        adaptive_mean = cv2.adaptiveThreshold(thickened, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 21, 5)
        binary_methods.append(("Adaptive-Mean", adaptive_mean))
        
        # Custom threshold
        mean_val = np.mean(thickened)
        std_val = np.std(thickened)
        custom_threshold = max(60, min(180, mean_val - 0.8 * std_val))
        _, custom_binary = cv2.threshold(thickened, custom_threshold, 255, cv2.THRESH_BINARY)
        binary_methods.append(("Custom", custom_binary))
        
        # Triangle threshold
        _, triangle_binary = cv2.threshold(thickened, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_TRIANGLE)
        binary_methods.append(("Triangle", triangle_binary))
        
        # Choose best binary
        best_binary = otsu_binary
        best_score = 0
        best_method = "Otsu"
        
        for method_name, binary_img in binary_methods:
            score = self._evaluate_binary_quality(binary_img)
            if score > best_score:
                best_score = score
                best_binary = binary_img
                best_method = method_name
        
        print(f"    Best binarization: {best_method} (score: {best_score:.3f})")
        
        # Final cleanup
        kernel_close = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 1))
        final_binary = cv2.morphologyEx(best_binary, cv2.MORPH_CLOSE, kernel_close)
        kernel_open = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 1))
        final_binary = cv2.morphologyEx(final_binary, cv2.MORPH_OPEN, kernel_open)
        
        return filtered, final_binary

    def _evaluate_binary_quality(self, binary_img: np.ndarray) -> float:
        """Evaluate binary image quality - exact from first code"""
        text_pixels = np.sum(binary_img == 0)
        total_pixels = binary_img.size
        text_ratio = text_pixels / total_pixels
        
        if 0.08 <= text_ratio <= 0.30:
            density_score = 1.0 - abs(0.15 - text_ratio) / 0.15
        else:
            density_score = 0.1
        
        edges = cv2.Canny(binary_img, 50, 150)
        edge_pixels = np.sum(edges > 0)
        edge_ratio = edge_pixels / total_pixels
        edge_score = min(1.0, edge_ratio * 10)
        
        return density_score * 0.7 + edge_score * 0.3

    def detect_columns_super_robust(self, binary_image: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Superior column detection - exact from first code"""
        height, width = binary_image.shape
        print(f"  Analyzing {width}x{height} image for columns...")
        
        # Enhanced vertical projection
        vertical_projection = np.sum(binary_image == 0, axis=0)
        
        # Heavy smoothing
        kernel_size = max(9, width // 100)
        if kernel_size % 2 == 0:
            kernel_size += 1
        
        smoothed = cv2.GaussianBlur(vertical_projection.astype(np.float32), (kernel_size, 1), 0).flatten()
        
        # Multiple threshold analysis
        mean_density = np.mean(smoothed)
        all_separators = set()
        
        thresholds = [mean_density * 0.05, mean_density * 0.10, mean_density * 0.15, mean_density * 0.25, mean_density * 0.35]
        
        for threshold in thresholds:
            separators = self._find_separators_with_threshold(smoothed, threshold, width)
            all_separators.update(separators)
        
        # Valley detection
        valleys = self._find_valleys_in_projection(smoothed, width)
        all_separators.update(valleys)
        
        # Consolidate separators
        if all_separators:
            separators_list = sorted(list(all_separators))
            merged_separators = []
            merge_distance = width * 0.03
            
            for sep in separators_list:
                if not merged_separators or (sep - merged_separators[-1]) > merge_distance:
                    merged_separators.append(sep)
            
            print(f"    Found {len(merged_separators)} separator candidates")
            columns = self._create_columns_from_separators(merged_separators, width, height)
            
            if len(columns) >= 2:
                print(f"    Successfully detected {len(columns)} columns")
                return columns
        
        # Intelligent fallback - exact from first code
        print("    Applying intelligent fallback...")
        potential_splits = []
        section_size = width // 4
        for i in range(1, 4):
            start_idx = i * section_size - section_size // 2
            end_idx = i * section_size + section_size // 2
            section = smoothed[start_idx:end_idx]
            min_idx = np.argmin(section)
            potential_splits.append(start_idx + min_idx)
        
        valid_splits = []
        for split in potential_splits:
            left_density = np.mean(smoothed[:split])
            right_density = np.mean(smoothed[split:])
            if left_density > mean_density * 0.2 and right_density > mean_density * 0.2:
                valid_splits.append(split)
        
        if valid_splits:
            if len(valid_splits) >= 2:
                split1, split2 = valid_splits[0], valid_splits[-1]
                margin = width // 100
                columns = [(0, 0, split1 - margin, height), (split1 + margin, 0, split2 - split1 - 2*margin, height), (split2 + margin, 0, width - split2 - margin, height)]
                print(f"    Intelligent split: 3 columns created")
                return columns
            else:
                split = valid_splits[0]
                margin = width // 100
                columns = [(0, 0, split - margin, height), (split + margin, 0, width - split - margin, height)]
                print(f"    Intelligent split: 2 columns created")
                return columns
        
        # Force split for wide images
        if width > 600:
            if width > 1200:
                col_width = width // 3
                margin = width // 80
                columns = [(0, 0, col_width - margin, height), (col_width + margin, 0, col_width - 2*margin, height), (2*col_width + margin, 0, width - 2*col_width - margin, height)]
                print(f"    Force-split into 3 columns")
                return columns
            else:
                col_width = width // 2
                margin = width // 80
                columns = [(0, 0, col_width - margin, height), (col_width + margin, 0, width - col_width - margin, height)]
                print(f"    Force-split into 2 columns")
                return columns
        
        print(f"    Single column detected")
        return [(0, 0, width, height)]

    def _find_separators_with_threshold(self, projection: np.ndarray, threshold: float, width: int) -> List[int]:
        """Find separators - exact from first code"""
        separators = []
        in_separator = False
        separator_start = 0
        min_separator_width = max(3, width // 300)
        
        for i, density in enumerate(projection):
            if density < threshold and not in_separator:
                separator_start = i
                in_separator = True
            elif density >= threshold and in_separator:
                separator_width = i - separator_start
                if separator_width >= min_separator_width:
                    separator_center = separator_start + separator_width // 2
                    separators.append(separator_center)
                in_separator = False
        
        if in_separator and (len(projection) - separator_start) >= min_separator_width:
            separators.append(separator_start + (len(projection) - separator_start) // 2)
        
        return separators

    def _find_valleys_in_projection(self, projection: np.ndarray, width: int) -> List[int]:
        """Find valleys - exact from first code"""
        valleys = []
        window_size = max(5, width // 200)
        
        for i in range(window_size, len(projection) - window_size):
            window = projection[i-window_size:i+window_size+1]
            if projection[i] == np.min(window) and projection[i] < np.mean(projection) * 0.5:
                valleys.append(i)
        
        edge_margin = width * 0.08
        filtered_valleys = [v for v in valleys if edge_margin < v < width - edge_margin]
        return filtered_valleys

    def _create_columns_from_separators(self, separators: List[int], width: int, height: int) -> List[Tuple[int, int, int, int]]:
        """Create columns - exact from first code"""
        if not separators:
            return [(0, 0, width, height)]
        
        boundaries = [0] + separators + [width]
        columns = []
        min_col_width = width * 0.12
        
        for i in range(len(boundaries) - 1):
            left = boundaries[i]
            right = boundaries[i + 1]
            col_width = right - left
            
            if col_width >= min_col_width:
                margin = max(2, col_width // 100)
                if i > 0:
                    left += margin
                if i < len(boundaries) - 2:
                    right -= margin
                
                final_width = right - left
                if final_width > 0:
                    columns.append((left, 0, final_width, height))
        
        return columns

    def find_text_regions_in_column(self, binary_image: np.ndarray, column_box: Tuple[int, int, int, int]) -> List[Tuple[int, int, int, int]]:
        """Find text regions - exact from first code"""
        x, y, w, h = column_box
        column_region = binary_image[y:y+h, x:x+w]
        horizontal_projection = np.sum(column_region == 0, axis=1)
        
        smoothing_kernel = max(3, h // 150)
        if smoothing_kernel % 2 == 0:
            smoothing_kernel += 1
        
        smoothed = cv2.GaussianBlur(horizontal_projection.astype(np.float32), (1, smoothing_kernel), 0).flatten()
        
        mean_density = np.mean(smoothed)
        std_density = np.std(smoothed)
        text_threshold = max(mean_density * 0.15, std_density * 0.3)
        
        text_regions = []
        in_text = False
        region_start = 0
        min_line_height = max(6, h // 150)
        max_gap = max(1, h // 200)
        gap_counter = 0
        
        for i, density in enumerate(smoothed):
            if density > text_threshold:
                if not in_text:
                    region_start = i
                    in_text = True
                gap_counter = 0
            else:
                if in_text:
                    gap_counter += 1
                    if gap_counter > max_gap:
                        region_height = i - gap_counter - region_start
                        if region_height >= min_line_height:
                            text_regions.append((x, y + region_start, w, region_height))
                        in_text = False
                        gap_counter = 0
        
        if in_text:
            region_height = len(smoothed) - region_start
            if region_height >= min_line_height:
                text_regions.append((x, y + region_start, w, region_height))
        
        return text_regions

    def extract_text_comprehensive(self, image: Image.Image, region: Tuple[int, int, int, int]) -> str:
        """Comprehensive text extraction - optimized version"""
        x, y, w, h = region
        
        padding = 8
        crop_x = max(0, x - padding)
        crop_y = max(0, y - padding)
        crop_w = min(image.width - crop_x, w + 2 * padding)
        crop_h = min(image.height - crop_y, h + 2 * padding)
        
        region_image = image.crop((crop_x, crop_y, crop_x + crop_w, crop_y + crop_h))
        region_array = np.array(region_image)
        
        if len(region_array.shape) == 3:
            region_gray = cv2.cvtColor(region_array, cv2.COLOR_RGB2GRAY)
        else:
            region_gray = region_array
        
        all_extracted_texts = []
        
        # Method 1: Enhanced processing
        try:
            alpha = 4.0
            beta = -120
            contrasted = cv2.convertScaleAbs(region_gray, alpha=alpha, beta=beta)
            
            clahe = cv2.createCLAHE(clipLimit=10.0, tileGridSize=(2,2))
            clahe_applied = clahe.apply(contrasted)
            
            gaussian = cv2.GaussianBlur(clahe_applied, (0, 0), 1.0)
            unsharp = cv2.addWeighted(clahe_applied, 3.0, gaussian, -2.0, 0)
            unsharp = np.clip(unsharp, 0, 255).astype(np.uint8)
            
            # Resize for OCR
            min_width, min_height = 400, 80
            if crop_w < min_width or crop_h < min_height:
                scale = max(min_width / crop_w, min_height / crop_h, 3.0)
                new_size = (int(crop_w * scale), int(crop_h * scale))
                region_pil = Image.fromarray(unsharp)
                region_pil = region_pil.resize(new_size, Image.Resampling.LANCZOS)
                unsharp = np.array(region_pil)
            
            # Multiple binarization
            binary_methods = [
                ("Otsu", lambda img: cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]),
                ("Adaptive-G", lambda img: cv2.adaptiveThreshold(img, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2))
            ]
            
            for method_name, binarize_func in binary_methods:
                try:
                    binary_img = binarize_func(unsharp)
                    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 1))
                    cleaned = cv2.morphologyEx(binary_img, cv2.MORPH_CLOSE, kernel)
                    pil_image = Image.fromarray(cleaned)
                    
                    for config in [r'--oem 3 --psm 6 -l kan', r'--oem 3 --psm 7 -l kan']:
                        try:
                            text = pytesseract.image_to_string(pil_image, config=config).strip()
                            if text:
                                confidence = self._calculate_text_confidence(text)
                                all_extracted_texts.append((text, confidence, f"{method_name}-{config}"))
                        except:
                            continue
                except Exception:
                    continue
        except Exception:
            pass
        
        # Method 2: Direct OCR
        try:
            direct_gray = region_image.convert('L') if region_image.mode != 'L' else region_image
            for config in [r'--oem 3 --psm 6 -l kan', r'--oem 1 --psm 6 -l kan']:
                try:
                    direct_text = pytesseract.image_to_string(direct_gray, config=config).strip()
                    if direct_text:
                        confidence = self._calculate_text_confidence(direct_text)
                        all_extracted_texts.append((direct_text, confidence, f"direct-{config}"))
                except:
                    continue
        except Exception:
            pass
        
        # Choose best result
        if all_extracted_texts:
            all_extracted_texts.sort(key=lambda x: x[1], reverse=True)
            best_text, best_conf, best_method = all_extracted_texts[0]
            return best_text
        return ""

    def _calculate_text_confidence(self, text: str) -> float:
        """Calculate text confidence - exact from first code"""
        if not text or not text.strip():
            return 0.0
        
        score = 0.0
        text = text.strip()
        
        score += min(len(text), 200) / 200.0
        
        kannada_chars = len(re.findall(r'[ಅ-ೌ]', text))
        total_chars = len(text)
        if total_chars > 0:
            kannada_ratio = kannada_chars / total_chars
            score += kannada_ratio * 3.0
        
        special_chars = len(re.findall(r'[^\w\s\u0C80-\u0CFF]', text))
        if total_chars > 0:
            special_ratio = special_chars / total_chars
            if special_ratio > 0.4:
                score -= special_ratio
        
        words = text.split()
        if len(words) > 1:
            score += 0.5
        elif len(words) == 1 and len(words[0]) == 1:
            score -= 1.0
        
        return max(0.0, score)

    def create_enhanced_visualization(self, original_image: Image.Image, binary_image: np.ndarray,
                                    columns: List[Tuple[int, int, int, int]], 
                                    text_regions_per_column: List[List[Tuple[int, int, int, int]]], 
                                    page_num: int):
        """Create visualization - exact from first code"""
        height, width = binary_image.shape
        original_array = np.array(original_image.convert('RGB'))
        binary_rgb = cv2.cvtColor(binary_image, cv2.COLOR_GRAY2RGB)
        
        comparison = np.hstack([original_array, binary_rgb])
        comparison_img = Image.fromarray(comparison)
        draw = ImageDraw.Draw(comparison_img)
        
        colors = ['red', 'lime', 'blue', 'orange', 'magenta', 'cyan']
        
        for side_offset in [0, width]:
            for col_idx, (x, y, w, h) in enumerate(columns):
                color = colors[col_idx % len(colors)]
                adj_x = x + side_offset
                
                draw.rectangle([adj_x, y, adj_x + w, y + h], outline=color, width=5)
                draw.text((adj_x + 10, y + 10), f'COL-{col_idx + 1}', fill=color)
                
                if col_idx < len(text_regions_per_column):
                    for region_idx, (rx, ry, rw, rh) in enumerate(text_regions_per_column[col_idx]):
                        adj_rx = rx + side_offset
                        draw.rectangle([adj_rx, ry, adj_rx + rw, ry + rh], outline=color, width=2)
                        draw.text((adj_rx + 3, ry + 3), str(region_idx + 1), fill=color)
        
        viz_path = os.path.join("debug_annotations", f"page_{page_num}_enhanced.png")
        comparison_img.save(viz_path)
        print(f"    Visualizations saved: debug_annotations/")

    def process_page_by_columns(self, image: Image.Image, page_num: int) -> str:
        """Process page - exact logic from first code"""
        print(f"\nProcessing page {page_num}...")
        
        enhanced_gray, binary = self.enhance_image_aggressively(image)
        columns = self.detect_columns_super_robust(binary)
        columns.sort(key=lambda col: col[0])
        
        # Validate columns
        validated_columns = []
        min_text_pixels = 100
        
        for col_idx, column_box in enumerate(columns):
            x, y, w, h = column_box
            column_region = binary[y:y+h, x:x+w]
            text_pixels = np.sum(column_region == 0)
            
            if text_pixels >= min_text_pixels:
                validated_columns.append(column_box)
                print(f"    Column {col_idx + 1}: {w}px wide, {text_pixels} text pixels - VALID")
            else:
                print(f"    Column {col_idx + 1}: {w}px wide, {text_pixels} text pixels - REJECTED")
        
        columns = validated_columns
        
        page_text_parts = []
        all_text_regions = []
        
        for col_idx, column_box in enumerate(columns):
            print(f"  Column {col_idx + 1}:")
            
            text_regions = self.find_text_regions_in_column(binary, column_box)
            all_text_regions.append(text_regions)
            text_regions.sort(key=lambda region: region[1])
            print(f"    Found {len(text_regions)} text regions")
            
            column_texts = []
            total_chars = 0
            
            for region_idx, region_box in enumerate(text_regions):
                text = self.extract_text_comprehensive(image, region_box)
                
                if text and len(text.strip()) > 1:
                    column_texts.append(text)
                    total_chars += len(text)
            
            if column_texts:
                column_text = '\n'.join(column_texts)
                page_text_parts.append(column_text)
                print(f"    Column {col_idx + 1} TOTAL: {total_chars} characters extracted")
            else:
                print(f"    Column {col_idx + 1} TOTAL: No valid text")
        
        # Create visualization
        self.create_enhanced_visualization(image, binary, columns, all_text_regions, page_num)
        
        # Backup whole page OCR
        if not page_text_parts:
            print(f"  No column text found, trying whole page OCR...")
            whole_page_text = self.extract_text_comprehensive(image, (0, 0, image.width, image.height))
            if whole_page_text:
                print(f"  Whole page OCR: {len(whole_page_text)} characters")
                return whole_page_text
        
        return '\n\n'.join(page_text_parts) if page_text_parts else ""

    def enhance_with_gemini(self, raw_text: str) -> Dict:
        """AI enhancement with Gemini"""
        if not GEMINI_API_KEY:
            print("    Using basic text cleanup (no API key)")
            return {'enhanced_text': self._basic_text_cleanup(raw_text), 'improvements': ['Basic cleanup'], 'confidence': 0.7}
        
        print("  Enhancing text with Gemini AI...")
        
        prompt = f"""You are an expert in Kannada language and OCR post-processing. Enhance this OCR text by:
1. Correcting OCR errors and broken conjuncts
2. Fixing word boundaries and spacing
3. Improving sentence structure
4. Ensuring proper Kannada grammar

Raw OCR Text:
{raw_text}

Respond in JSON format:
{{"enhanced_text": "corrected text", "improvements": ["list of improvements"], "confidence": 0.95}}"""

        try:
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.1, "maxOutputTokens": 4000}
            }
            
            response = requests.post(f"{self.gemini_url}?key={GEMINI_API_KEY}", 
                                   headers={'Content-Type': 'application/json'}, 
                                   data=json.dumps(payload), timeout=45)
            
            if response.status_code == 200:
                result = response.json()
                ai_response = result['candidates'][0]['content']['parts'][0]['text']
                
                ai_response = ai_response.strip()
                if ai_response.startswith('```json'):
                    ai_response = ai_response[7:-3]
                elif ai_response.startswith('```'):
                    ai_response = ai_response[3:-3]
                
                try:
                    enhancement_result = json.loads(ai_response)
                    print(f"    AI Enhancement completed with {enhancement_result.get('confidence', 0.8):.2f} confidence")
                    return enhancement_result
                except json.JSONDecodeError:
                    print("    AI response parsing failed - using basic enhancement")
            else:
                print(f"    AI API error: {response.status_code}")
                
        except Exception as e:
            print(f"    AI enhancement error: {e}")
        
        return {'enhanced_text': self._basic_text_cleanup(raw_text), 'improvements': ['AI failed - basic cleanup'], 'confidence': 0.6}

    def _basic_text_cleanup(self, text: str) -> str:
        """Basic text cleanup"""
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
        
        corrections = {'ಙ': 'ಞ', 'ಛ': 'ಚ', 'ಠ': 'ಟ', 'ಢ': 'ಡ', 'ೞ': 'ಳ'}
        for wrong, correct in corrections.items():
            text = text.replace(wrong, correct)
        
        text = re.sub(r'([ಕ-ಹ])\s+([ಾ-ೌ])', r'\1\2', text)
        text = re.sub(r'([ಕ-ಹ])\s*್\s*([ಕ-ಹ])', r'\1್\2', text)
        
        words = text.split()
        cleaned_words = []
        kannada_chars = set('ಅಆಇಈಉಊಋಎಏಐಒಓಔಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳೞ೦೧೨೩೪೫೬೭೮೯')
        
        for word in words:
            if len(word) > 1 or any(c in kannada_chars for c in word):
                noise_ratio = len([c for c in word if not (c.isalnum() or ord(c) >= 0x0C80)]) / len(word)
                if noise_ratio < 0.5:
                    cleaned_words.append(word)
        
        return ' '.join(cleaned_words).strip()

    def create_final_document(self, raw_text: str, enhanced_results: Dict, pdf_path: str, stats: Dict) -> str:
        """Create final Word document"""
        timestamp = time.strftime("%Y%m%d_%H%M%S")
        base_name = os.path.splitext(os.path.basename(pdf_path))[0]
        output_filename = f"{base_name}_enhanced_kannada_{timestamp}.docx"
        
        doc = Document()
        
        # Title
        title = doc.add_heading('ಕನ್ನಡ ದಾಖಲೆ - ಸುಧಾರಿತ OCR ಫಲಿತಾಂಶ', 0)
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        # Stats
        doc.add_paragraph()
        info_para = doc.add_paragraph()
        info_para.add_run("ಸಂಸ್ಕರಣಾ ವಿವರಗಳು:\n").bold = True
        info_para.add_run(f"ಮೂಲ ಫೈಲ್: {os.path.basename(pdf_path)}\n")
        info_para.add_run(f"ದಿನಾಂಕ: {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        info_para.add_run(f"ಪುಟಗಳು: {stats.get('pages_processed', 0)}\n")
        info_para.add_run(f"ಕಾಲಮ್‌ಗಳು: {stats.get('columns_detected', 0)}\n")
        info_para.add_run(f"AI ವಿಶ್ವಾಸಾರ್ಹತೆ: {enhanced_results.get('confidence', 0.8):.0%}\n")
        info_para.add_run(f"ಸಮಯ: {stats.get('processing_time', 0):.2f} ಸೆಕೆಂಡುಗಳು")
        
        # Improvements
        improvements = enhanced_results.get('improvements', [])
        if improvements:
            doc.add_paragraph()
            doc.add_heading('AI ಸುಧಾರಣೆಗಳು:', level=2)
            for improvement in improvements:
                doc.add_paragraph(f"• {improvement}")
        
        # Statistics
        enhanced_text = enhanced_results.get('enhanced_text', '')
        kannada_chars = len(re.findall(r'[ಅ-ೌ]', enhanced_text))
        total_chars = len(enhanced_text)
        kannada_percentage = (kannada_chars / total_chars * 100) if total_chars > 0 else 0
        
        doc.add_paragraph()
        doc.add_heading('ಸಂಖ್ಯಾಶಾಸ್ತ್ರ:', level=2)
        stats_para = doc.add_paragraph()
        stats_para.add_run(f"ಒಟ್ಟು ಅಕ್ಷರಗಳು: {total_chars}\n")
        stats_para.add_run(f"ಒಟ್ಟು ಪದಗಳು: {len(enhanced_text.split())}\n")
        stats_para.add_run(f"ಕನ್ನಡ ಅಕ್ಷರಗಳು: {kannada_chars} ({kannada_percentage:.1f}%)")
        
        # Main content
        doc.add_paragraph()
        separator = doc.add_paragraph("-" * 60)
        separator.alignment = WD_ALIGN_PARAGRAPH.CENTER
        doc.add_paragraph()
        doc.add_heading('ಸುಧಾರಿತ ಪಠ್ಯ:', level=1)
        
        paragraphs = enhanced_text.split('\n\n')
        for para_text in paragraphs:
            if para_text.strip():
                if para_text.startswith('---'):
                    doc.add_heading(para_text.strip('- '), level=2)
                else:
                    para = doc.add_paragraph(para_text.strip())
                    for run in para.runs:
                        run.font.name = 'Noto Sans Kannada'
                        run.font.size = Inches(0.12)
        
        doc.save(output_filename)
        return output_filename

    def process_pdf_complete(self, pdf_path: str) -> Dict:
        """Complete PDF processing pipeline"""
        if not os.path.exists(pdf_path):
            return {'success': False, 'error': f'File not found: {pdf_path}'}
        
        print(f"Processing: {pdf_path}")
        print("Pipeline: PDF → Enhancement → Superior Column Detection → OCR → AI Enhancement")
        print("=" * 70)
        
        start_time = time.time()
        
        try:
            # Convert PDF
            images = self.pdf_to_images(pdf_path)
            if not images:
                return {'success': False, 'error': 'Failed to convert PDF'}
            
            # Process each page
            page_texts = []
            total_columns_detected = 0
            
            for page_num, image in enumerate(images, 1):
                page_text = self.process_page_by_columns(image, page_num)
                
                # Count columns for stats
                enhanced_gray, binary = self.enhance_image_aggressively(image)
                columns = self.detect_columns_super_robust(binary)
                total_columns_detected += len(columns)
                
                if page_text and page_text.strip():
                    page_header = f"--- ಪುಟ {page_num} ---"
                    full_page_text = f"{page_header}\n\n{page_text}"
                    page_texts.append(full_page_text)
                    print(f"  ✓ Page {page_num} SUCCESS - {len(page_text)} characters")
                else:
                    print(f"  ✗ Page {page_num} FAILED - No text extracted")
                    page_header = f"--- ಪುಟ {page_num} (ಪಠ್ಯ ಇಲ್ಲ) ---"
                    page_texts.append(page_header)
            
            # Combine text
            raw_combined_text = '\n\n'.join(page_texts)
            
            if not any(text for text in page_texts if len(text.strip()) > 20):
                return {'success': False, 'error': 'No meaningful text extracted'}
            
            print(f"\nRaw text extracted: {len(raw_combined_text)} characters")
            
            # AI Enhancement
            enhanced_results = self.enhance_with_gemini(raw_combined_text)
            
            # Create final document
            processing_stats = {
                'pages_processed': len(images),
                'columns_detected': total_columns_detected,
                'processing_time': time.time() - start_time
            }
            
            output_file = self.create_final_document(raw_combined_text, enhanced_results, pdf_path, processing_stats)
            
            result = {
                'success': True,
                'enhanced_text': enhanced_results['enhanced_text'],
                'improvements': enhanced_results['improvements'],
                'confidence': enhanced_results['confidence'],
                'output_file': output_file,
                'statistics': processing_stats
            }
            
            print(f"\n{'='*70}")
            print("ENHANCED KANNADA OCR COMPLETED SUCCESSFULLY!")
            print(f"{'='*70}")
            print(f"Output Document: {output_file}")
            print(f"Processing Time: {processing_stats['processing_time']:.2f} seconds")
            print(f"Pages: {processing_stats['pages_processed']}")
            print(f"Columns: {processing_stats['columns_detected']}")
            print(f"AI Confidence: {enhanced_results['confidence']:.0%}")
            print(f"Visualizations: debug_annotations/ & debug_enhancement/")
            
            return result
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            return {'success': False, 'error': str(e)}

def main():
    print("Enhanced Kannada OCR with Superior Column Detection")
    print("=" * 60)
    
    # Check dependencies
    required = [('cv2', 'opencv-python'), ('pytesseract', 'pytesseract'), ('fitz', 'PyMuPDF'), ('PIL', 'Pillow'), ('requests', 'requests'), ('docx', 'python-docx')]
    missing = []
    for module_name, install_name in required:
        try:
            __import__(module_name)
        except ImportError:
            missing.append(install_name)
    
    if missing:
        print(f"Missing dependencies: pip install {' '.join(missing)}")
        return False
    
    # Check API key
    if not GEMINI_API_KEY:
        print("Note: Create api.py with GEMINI_API_KEY for AI enhancement")
        print("      System will work with basic enhancement only\n")
    
    # Initialize processor
    processor = EnhancedKannadaOCR()
    
    # Get PDF file
    pdf_path = sys.argv[1] if len(sys.argv) > 1 else "sample.pdf"
    
    if not os.path.exists(pdf_path):
        print(f"Error: {pdf_path} not found")
        print(f"Usage: python {sys.argv[0]} <pdf_file>")
        return False
    
    # Process PDF
    result = processor.process_pdf_complete(pdf_path)
    
    if result['success']:
        print(f"\nFINAL RESULTS:")
        print(f"• Enhanced Document: {result['output_file']}")
        print(f"• AI Confidence: {result['confidence']:.0%}")
        print(f"• Improvements:")
        for improvement in result['improvements']:
            print(f"  - {improvement}")
        
        print(f"\nText Preview:")
        preview = result['enhanced_text'][:200]
        print(f"  {preview}..." if len(result['enhanced_text']) > 200 else f"  {preview}")
        
        return True
    else:
        print(f"\nProcessing Failed: {result['error']}")
        return False


# ...existing code...

from flask import Flask, request, jsonify
import tempfile
from flask_cors import CORS

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize your OCR processor once
ocr_processor = EnhancedKannadaOCR()

@app.route('/process_pdf', methods=['POST'])
def process_pdf_api():
    if 'pdf' not in request.files:
        return jsonify({'success': False, 'error': 'No PDF file uploaded'}), 400

    pdf_file = request.files['pdf']
    if pdf_file.filename == '':
        return jsonify({'success': False, 'error': 'No selected file'}), 400

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
            pdf_file.save(tmp.name)
            result = ocr_processor.process_pdf_complete(tmp.name)

        # Make sure response is always JSON with `success` flag
        return jsonify({
            "success": True,
            "enhanced_text": result.get("enhanced_text", ""),
            "confidence": result.get("confidence", 0.95),
            "improvements": result.get("improvements", []),
            "statistics": result.get("statistics", {})
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
