'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CanvasProps {
  width: number;
  height: number;
  tool: string;
  brushSize: number;
  brushColor: string;
}

const Canvas: React.FC<CanvasProps> = ({ width, height, tool, brushSize, brushColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [lastY, setLastY] = useState(0);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [tempCanvas, setTempCanvas] = useState<HTMLCanvasElement | null>(null);
  const [drawingHistory, setDrawingHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // 初始化画布
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布的实际尺寸
    canvas.width = width;
    canvas.height = height;

    // 设置默认样式
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 创建临时画布用于绘制临时图形
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    setTempCanvas(temp);
  }, [width, height]);

  // 保存当前画布状态到历史
  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // 如果当前不在历史的最后位置，删除后续历史
    const newHistory = drawingHistory.slice(0, historyIndex + 1);
    newHistory.push(imageData);
    
    setDrawingHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    // 限制历史记录数量
    if (newHistory.length > 20) {
      setDrawingHistory(newHistory.slice(-20));
      setHistoryIndex(19);
    }
  }, [drawingHistory, historyIndex]);

  // 当工具或颜色变化时更新画布上下文
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    
    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF'; // 擦除工具设置为白色
    } else {
      ctx.strokeStyle = brushColor;
    }
  }, [tool, brushSize, brushColor]);

  // 开始绘制
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setIsDrawing(true);
    setLastX(x);
    setLastY(y);
    setStartX(x);
    setStartY(y);

    // 如果是形状工具，保存当前状态到历史
    if (['line', 'rectangle', 'circle'].includes(tool)) {
      saveToHistory();
    }
  };

  // 绘制
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx || !tempCanvas) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (tool === 'brush' || tool === 'eraser') {
      // 画笔和橡皮擦工具
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();

      setLastX(x);
      setLastY(y);
    } else if (['line', 'rectangle', 'circle'].includes(tool)) {
      // 临时画布上绘制形状预览
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      // 恢复到保存的状态
      if (historyIndex >= 0 && drawingHistory[historyIndex]) {
        ctx.putImageData(drawingHistory[historyIndex], 0, 0);
      }

      // 在临时画布上绘制当前形状
      tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.lineWidth = brushSize;
      tempCtx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : brushColor;

      if (tool === 'line') {
        tempCtx.beginPath();
        tempCtx.moveTo(startX, startY);
        tempCtx.lineTo(x, y);
        tempCtx.stroke();
      } else if (tool === 'rectangle') {
        const width = x - startX;
        const height = y - startY;
        tempCtx.strokeRect(startX, startY, width, height);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(x - startX, 2) + Math.pow(y - startY, 2));
        tempCtx.beginPath();
        tempCtx.arc(startX, startY, radius, 0, 2 * Math.PI);
        tempCtx.stroke();
      }

      // 将临时画布内容复制到主画布
      ctx.drawImage(tempCanvas, 0, 0);
    }
  };

  // 停止绘制
  const stopDrawing = () => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (['line', 'rectangle', 'circle'].includes(tool)) {
      // 将临时画布的内容永久绘制到主画布
      if (tempCanvas) {
        ctx.drawImage(tempCanvas, 0, 0);
        // 清除临时画布
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) {
          tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
        }
      }
    }

    setIsDrawing(false);
  };

  // 清空画布
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawingHistory([]);
    setHistoryIndex(-1);
  };

  return (
    <div style={{ position: 'relative', width: width, height: height }}>
      <canvas
        id="aicanvas"
        ref={canvasRef}
        width={width}
        height={height}
        className="canvas"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseOut={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      <button
        onClick={clearCanvas}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          padding: '5px 10px',
          backgroundColor: '#f44336',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          zIndex: 10
        }}
      >
        清空
      </button>
    </div>
  );
};

export default Canvas;