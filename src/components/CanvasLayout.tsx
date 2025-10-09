'use client';

import React, { useState, useEffect } from 'react';
import Canvas from './Canvas';

const CanvasLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tool, setTool] = useState('brush');
  const [brushSize, setBrushSize] = useState(5);
  const [brushColor, setBrushColor] = useState('#000000');
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  // 处理窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        // PC端：画布大小为主要内容区域的大小
        setCanvasSize({
          width: window.innerWidth - 250 - 40, // 250为侧边栏宽度，40为左右padding
          height: window.innerHeight - 40 // 40为上下padding
        });
      } else {
        // 移动端：画布大小为屏幕大小减去顶部栏高度
        setCanvasSize({
          width: window.innerWidth - 40,
          height: window.innerHeight - 70 - 40 // 70为顶部栏高度，40为上下padding
        });
      }
    };

    // 初始设置
    handleResize();
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // 切换侧边栏显示状态
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // 导出画布函数
  const exportCanvas = (format: 'png' | 'jpeg' | 'webp') => {
    const canvas = document.getElementById('aicanvas') as HTMLCanvasElement;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `canvas.${format}`;
    
    // 根据格式设置MIME类型
    let mimeType = '';
    switch (format) {
      case 'png':
        mimeType = 'image/png';
        break;
      case 'jpeg':
        mimeType = 'image/jpeg';
        break;
      case 'webp':
        mimeType = 'image/webp';
        break;
      default:
        mimeType = 'image/png';
    }
    
    link.href = canvas.toDataURL(mimeType);
    link.click();
  };

  return (
    <div className="canvas-layout">
      {/* 顶部栏 - 移动端显示 */}
      <div className="topbar">
        <button className="menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
        <h1>AI Canvas</h1>
        <div></div> {/* 用于居中标题 */}
      </div>

      {/* 侧边栏 - PC端显示 */}
      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <h2>画布工具</h2>
        
        <div className="toolbar">
          <div className="tool-item">
            <label className="tool-label">工具:</label>
            <select 
              value={tool} 
              onChange={(e) => setTool(e.target.value)}
              className="c-input"
            >
              <option value="brush">画笔</option>
              <option value="eraser">橡皮擦</option>
              <option value="line">直线</option>
              <option value="rectangle">矩形</option>
              <option value="circle">圆形</option>
            </select>
          </div>

          <div className="tool-item">
            <label className="tool-label">画笔大小:</label>
            <input
              type="range"
              min="1"
              max="50"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="c-input"
            />
            <span>{brushSize}px</span>
          </div>

          <div className="tool-item">
            <label className="tool-label">颜色:</label>
            <input
              type="color"
              value={brushColor}
              onChange={(e) => setBrushColor(e.target.value)}
              className="c-input"
            />
          </div>

          <div className="tool-item">
            <label className="tool-label">导出格式:</label>
            <div className="c-btn-group">
              <button 
                className="c-btn c-btn-primary"
                onClick={() => exportCanvas('png')}
              >
                PNG
              </button>
              <button 
                className="c-btn c-btn-primary"
                onClick={() => exportCanvas('jpeg')}
              >
                JPEG
              </button>
              <button 
                className="c-btn c-btn-primary"
                onClick={() => exportCanvas('webp')}
              >
                WEBP
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="main-content">
        <div className="canvas-container">
          <Canvas 
            width={canvasSize.width} 
            height={canvasSize.height} 
            tool={tool}
            brushSize={brushSize}
            brushColor={brushColor}
          />
        </div>
      </div>

      {/* 遮罩层 - 移动端显示侧边栏时使用 */}
      {isSidebarOpen && window.innerWidth <= 768 && (
        <div 
          className="c-overlay" 
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            backgroundColor: 'rgba(0, 0, 0, 0.5)', 
            zIndex: 99 
          }}
          onClick={toggleSidebar}
        ></div>
      )}
    </div>
  );
};

export default CanvasLayout;