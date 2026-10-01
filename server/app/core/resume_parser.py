"""
Resume parser utilities for extracting text from various file formats
"""
import PyPDF2
import docx
from pathlib import Path

def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF file"""
    try:
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            text = ""
            for page_num, page in enumerate(pdf_reader.pages):
                try:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                except Exception as e:
                    print(f"Error extracting text from page {page_num + 1}: {e}")
            
            if text.strip():
                return text.strip()
            else:
                print("No text extracted from PDF - might be scanned/image-based")
                return ""
    except Exception as e:
        print(f"Error extracting text from PDF: {e}")
        return ""

def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(file_path)
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from DOCX: {e}")
        return ""

def extract_text_from_doc(file_path: str) -> str:
    """Extract text from DOC file (older Word format)"""
    # For DOC files, you might need additional libraries like python-docx2txt or antiword
    # For now, return empty string
    print("DOC format not fully supported yet. Please use DOCX or PDF.")
    return ""

def extract_text_from_resume(file_path: str) -> str:
    """
    Extract text from resume file based on extension
    
    Args:
        file_path: Path to resume file
        
    Returns:
        Extracted text content
    """
    file_path_obj = Path(file_path)
    extension = file_path_obj.suffix.lower()
    
    if extension == '.pdf':
        return extract_text_from_pdf(file_path)
    elif extension == '.docx':
        return extract_text_from_docx(file_path)
    elif extension == '.doc':
        return extract_text_from_doc(file_path)
    else:
        print(f"Unsupported file format: {extension}")
        return ""
