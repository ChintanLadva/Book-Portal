import React, { useState, useRef, useCallback, forwardRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import HTMLFlipBook from "react-pageflip";
import { ChevronLeft, ChevronRight, Loader2, X, BookOpen } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// Each page of the book must be wrapped in forwardRef for react-pageflip
const BookPage = forwardRef(({ pageNumber, width, height }, ref) => {
    return (
        <div
            ref={ref}
            className="bg-[#fdf8f0] shadow-inner flex items-start justify-center overflow-hidden"
            style={{ width, height }}
        >
            <Page
                pageNumber={pageNumber}
                width={width}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="!bg-transparent"
                loading={
                    <div className="flex items-center justify-center w-full h-full">
                        <Loader2 className="w-6 h-6 text-golden animate-spin" />
                    </div>
                }
            />
        </div>
    );
});

BookPage.displayName = "BookPage";

const BookReader = ({ pdfUrl, onClose, initialPage = 0, onPageChange }) => {
    const [numPages, setNumPages] = useState(null);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const flipBookRef = useRef(null);
    const containerRef = useRef(null);
    const [dimensions, setDimensions] = useState({ width: 400, height: 566 });
    const [pageRatio, setPageRatio] = useState(1.414); // default A4 ratio (h/w)

    // Recalculate dimensions whenever container width or ratio changes
    const updateDimensions = useCallback(() => {
        if (containerRef.current) {
            const containerWidth = containerRef.current.offsetWidth;
            // Each page = half of book width, leave 80px for shadows/padding
            const pageWidth = Math.min(Math.floor((containerWidth - 80) / 2), 500);
            // Use the REAL page ratio so nothing gets cut
            const pageHeight = Math.floor(pageWidth * pageRatio);
            setDimensions({ width: pageWidth, height: pageHeight });
        }
    }, [pageRatio]);

    useEffect(() => {
        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        return () => window.removeEventListener("resize", updateDimensions);
    }, [updateDimensions]);

    const onDocumentLoadSuccess = useCallback(
        async ({ numPages: total }) => {
            setNumPages(total);

            // Fetch the actual PDF page dimensions to compute correct ratio
            try {
                const pdf = await pdfjs.getDocument(pdfUrl).promise;
                const firstPage = await pdf.getPage(1);
                const viewport = firstPage.getViewport({ scale: 1 });
                const ratio = viewport.height / viewport.width;
                setPageRatio(ratio); // this triggers updateDimensions via useEffect
            } catch (e) {
                // keep default ratio if something goes wrong
                console.warn("Could not read PDF page dimensions:", e);
            }

            setLoading(false);
        },
        [pdfUrl]
    );

    const onDocumentLoadError = useCallback((err) => {
        setError("Failed to load PDF");
        setLoading(false);
        console.error("PDF load error:", err);
    }, []);

    const handleFlip = useCallback(
        (e) => {
            const nextIdx = e.data;
            setCurrentPage(nextIdx);
            if (onPageChange) {
                onPageChange(nextIdx + 1, numPages);
            }
        },
        [onPageChange, numPages]
    );

    const goToPrevPage = () => flipBookRef.current?.pageFlip()?.flipPrev();
    const goToNextPage = () => flipBookRef.current?.pageFlip()?.flipNext();

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "ArrowLeft") goToPrevPage();
            if (e.key === "ArrowRight") goToNextPage();
            if (e.key === "Escape" && onClose) onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div ref={containerRef} className="w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[#2A3B4C] flex items-center gap-2">
                    <BookOpen size={20} className="text-golden-dark" />
                    Book Reader
                </h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        <X size={20} className="text-gray-500" />
                    </button>
                )}
            </div>

            {/* PDF Document */}
            <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 className="w-8 h-8 text-golden animate-spin" />
                        <p className="text-sm text-gray-500 font-medium">Loading book...</p>
                    </div>
                }
            >
                {!loading && !error && numPages && dimensions.width > 0 && (
                    <>
                        {/* FlipBook */}
                        <div
                            className="flex justify-center w-full pb-8"
                            style={{ perspective: "2000px" }}
                        >
                            <HTMLFlipBook
                                ref={flipBookRef}
                                width={dimensions.width}
                                height={dimensions.height}
                                size="fixed"
                                minWidth={280}
                                maxWidth={500}
                                minHeight={380}
                                maxHeight={900}
                                showCover={true}
                                mobileScrollSupport={true}
                                onFlip={handleFlip}
                                className="book-flip"
                                startPage={Math.max(0, initialPage)}
                                drawShadow={true}
                                flippingTime={800}
                                usePortrait={false}
                                startZIndex={0}
                                autoSize={false}
                                maxShadowOpacity={0.5}
                                showPageCorners={true}
                                disableFlipByClick={false}
                            >
                                {Array.from({ length: numPages }, (_, i) => (
                                    <BookPage
                                        key={i}
                                        pageNumber={i + 1}
                                        width={dimensions.width}
                                        height={dimensions.height}
                                    />
                                ))}
                            </HTMLFlipBook>
                        </div>

                        {/* Navigation Controls */}
                        <div className="flex items-center justify-center gap-6 mt-6">
                            <button
                                onClick={goToPrevPage}
                                disabled={currentPage === 0}
                                className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-golden transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <ChevronLeft size={20} className="text-gray-700" />
                            </button>

                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-600 bg-gray-50 px-5 py-2.5 rounded-xl border border-gray-100">
                                <span className="text-golden-dark">{currentPage + 1}</span>
                                <span>/</span>
                                <span>{numPages}</span>
                            </div>

                            <button
                                onClick={goToNextPage}
                                disabled={currentPage >= numPages - 1}
                                className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-golden transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <ChevronRight size={20} className="text-gray-700" />
                            </button>
                        </div>
                    </>
                )}
            </Document>

            {error && (
                <div className="text-center py-16">
                    <BookOpen size={48} className="text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">{error}</p>
                </div>
            )}
        </div>
    );
};

export default BookReader;
