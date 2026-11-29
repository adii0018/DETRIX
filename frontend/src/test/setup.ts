import '@testing-library/jest-dom/vitest';

// Polyfill window.matchMedia for Vitest / JSDOM
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (_query: string) => ({
      matches: false,
      media: _query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });

  // Polyfill scrollTo
  window.scrollTo = () => {};

  // Polyfill ResizeObserver for JSDOM (required by react-resizable-panels and Cytoscape)
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.ResizeObserver = ResizeObserverMock as any;
  globalThis.ResizeObserver = ResizeObserverMock as any;

  // Polyfill IntersectionObserver for JSDOM (required by motion/react whileInView)
  class IntersectionObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  }
  window.IntersectionObserver = IntersectionObserverMock as any;
  globalThis.IntersectionObserver = IntersectionObserverMock as any;

  // Polyfill HTMLCanvasElement.prototype.getContext for Cytoscape.js in JSDOM
  if (typeof HTMLCanvasElement !== 'undefined') {
    (HTMLCanvasElement.prototype as any).getContext = function (type: string) {
      if (type === '2d') {
        return {
          fillRect: () => {},
          clearRect: () => {},
          getImageData: (_x: number, _y: number, w: number, h: number) => ({
            data: new Array(w * h * 4),
          }),
          putImageData: () => {},
          createImageData: () => [],
          setTransform: () => {},
          drawImage: () => {},
          save: () => {},
          fillText: () => {},
          restore: () => {},
          beginPath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          closePath: () => {},
          stroke: () => {},
          translate: () => {},
          scale: () => {},
          rotate: () => {},
          arc: () => {},
          fill: () => {},
          measureText: () => ({
            width: 50,
            actualBoundingBoxAscent: 10,
            actualBoundingBoxDescent: 2,
          }),
          transform: () => {},
          rect: () => {},
          clip: () => {},
          setLineDash: () => {},
          getLineDash: () => [],
        };
      }
      return null;
    };

    (HTMLCanvasElement.prototype as any).toDataURL = function () {
      return 'data:image/png;base64,mockPng';
    };
  }
}
