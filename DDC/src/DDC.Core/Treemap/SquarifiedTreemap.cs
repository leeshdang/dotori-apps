// Copyright 2026 Dotori Tools
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

using System;
using System.Collections.Generic;
using System.Linq;
using DDC.Core.Models;

namespace DDC.Core.Treemap;

/// <summary>
/// Squarified Treemap 레이아웃 계산 알고리즘 및 테마 색상 생성기
/// Mark Bruls, Kees Huizing, and Jarke J. van Wijk의 'Squarified Treemaps' 논문 기반
/// </summary>
public static class SquarifiedTreemap
{
    public static List<TreemapRectangle> ComputeLayout(
        DiskItem parent,
        double width,
        double height,
        int maxItems = 150)
    {
        var result = new List<TreemapRectangle>();
        if (parent == null || width <= 10 || height <= 10)
            return result;

        // 크기가 0보다 큰 자식들 선별
        var validChildren = parent.Children
            .Where(c => c.SizeBytes > 0)
            .OrderByDescending(c => c.SizeBytes)
            .Take(maxItems)
            .ToList();

        if (validChildren.Count == 0)
            return result;

        long totalSize = validChildren.Sum(c => c.SizeBytes);
        if (totalSize <= 0)
            return result;

        // 화면 총 면적에 비례하도록 정규화
        double totalArea = width * height;
        var elements = validChildren.Select(c => new Element
        {
            Item = c,
            Area = ((double)c.SizeBytes / totalSize) * totalArea
        }).ToList();

        var bounds = new RectBox(0, 0, width, height);
        LayoutChildren(elements, bounds, result);

        return result;
    }

    private static void LayoutChildren(List<Element> children, RectBox bounds, List<TreemapRectangle> result)
    {
        var remainingChildren = new List<Element>(children);
        var currentBounds = bounds;

        while (remainingChildren.Count > 0)
        {
            var row = new List<Element>();
            double shortestSide = Math.Min(currentBounds.Width, currentBounds.Height);
            if (shortestSide <= 0) break;

            row.Add(remainingChildren[0]);
            remainingChildren.RemoveAt(0);

            while (remainingChildren.Count > 0)
            {
                var nextCandidate = remainingChildren[0];
                var testRow = new List<Element>(row) { nextCandidate };

                if (WorstAspectRatio(testRow, shortestSide) <= WorstAspectRatio(row, shortestSide))
                {
                    row.Add(nextCandidate);
                    remainingChildren.RemoveAt(0);
                }
                else
                {
                    break;
                }
            }

            // row 내 아이템들을 currentBounds에 배치
            currentBounds = LayoutRow(row, currentBounds, shortestSide, result);
        }
    }

    private static RectBox LayoutRow(List<Element> row, RectBox bounds, double shortestSide, List<TreemapRectangle> result)
    {
        double rowArea = row.Sum(e => e.Area);
        bool isHorizontal = bounds.Width >= bounds.Height;

        double rowThickness = rowArea / shortestSide;

        double currentOffset = 0;
        foreach (var element in row)
        {
            double elementLength = element.Area / rowThickness;
            TreemapRectangle rect;

            if (isHorizontal)
            {
                rect = new TreemapRectangle
                {
                    X = bounds.X,
                    Y = bounds.Y + currentOffset,
                    Width = rowThickness,
                    Height = elementLength,
                    Item = element.Item,
                    ColorHex = GetCategoryColor(element.Item)
                };
                currentOffset += elementLength;
            }
            else
            {
                rect = new TreemapRectangle
                {
                    X = bounds.X + currentOffset,
                    Y = bounds.Y,
                    Width = elementLength,
                    Height = rowThickness,
                    Item = element.Item,
                    ColorHex = GetCategoryColor(element.Item)
                };
                currentOffset += elementLength;
            }

            result.Add(rect);
        }

        // 남은 여백 계산
        if (isHorizontal)
        {
            return new RectBox(
                bounds.X + rowThickness,
                bounds.Y,
                Math.Max(0, bounds.Width - rowThickness),
                bounds.Height);
        }
        else
        {
            return new RectBox(
                bounds.X,
                bounds.Y + rowThickness,
                bounds.Width,
                Math.Max(0, bounds.Height - rowThickness));
        }
    }

    private static double WorstAspectRatio(List<Element> row, double sideLength)
    {
        if (row.Count == 0 || sideLength <= 0) return double.MaxValue;

        double totalArea = row.Sum(e => e.Area);
        if (totalArea <= 0) return double.MaxValue;

        double maxArea = row.Max(e => e.Area);
        double minArea = row.Min(e => e.Area);

        double sideSq = sideLength * sideLength;
        double totalAreaSq = totalArea * totalArea;

        double r1 = (sideSq * maxArea) / totalAreaSq;
        double r2 = totalAreaSq / (sideSq * minArea);

        return Math.Max(r1, r2);
    }

    /// <summary>
    /// 파일 확장자 및 폴더 유형에 따른 프리미엄 모던 컬러 맵핑
    /// </summary>
    public static string GetCategoryColor(DiskItem item)
    {
        if (item.IsDirectory)
        {
            // 디렉터리: 깊이 및 크기에 따라 푸른/보라 계열의 세련된 톤 배정
            long sizeMB = item.SizeBytes / (1024 * 1024);
            if (sizeMB > 10 * 1024) return "#3b82f6"; // 10GB 초과: 선명한 로얄 블루
            if (sizeMB > 1024) return "#2563eb";      // 1GB 초과: 딥 블루
            if (sizeMB > 100) return "#1d4ed8";       // 100MB 초과: 네이비 블루
            return "#1e40af";                         // 일반 폴더: 차분한 다크 블루
        }

        string ext = item.Extension;

        return ext switch
        {
            // 동영상 (바이올렛/퍼플)
            ".mp4" or ".mkv" or ".avi" or ".mov" or ".wmv" or ".flv" or ".webm" or ".m4v" => "#8b5cf6",

            // 오디오/음악 (시안/청록)
            ".mp3" or ".wav" or ".flac" or ".aac" or ".ogg" or ".m4a" or ".wma" => "#06b6d4",

            // 압축 파일 (앰버/골드 오렌지)
            ".zip" or ".rar" or ".7z" or ".tar" or ".gz" or ".iso" or ".bz2" or ".cab" => "#f59e0b",

            // 실행 파일 및 바이너리 (에메랄드/그린)
            ".exe" or ".dll" or ".msi" or ".sys" or ".bin" or ".bat" or ".cmd" or ".ps1" => "#10b981",

            // 이미지 (로즈/핑크)
            ".jpg" or ".jpeg" or ".png" or ".gif" or ".bmp" or ".webp" or ".svg" or ".ico" or ".psd" => "#ec4899",

            // 문서 (인디고/블루벨벳)
            ".pdf" or ".doc" or ".docx" or ".xls" or ".xlsx" or ".ppt" or ".pptx" or ".txt" or ".csv" or ".hwp" => "#6366f1",

            // 소스 코드 및 개발 (스카이블루)
            ".cs" or ".cpp" or ".c" or ".h" or ".java" or ".py" or ".js" or ".ts" or ".html" or ".css" or ".json" or ".xml" => "#0ea5e9",

            // 대용량 데이터베이스 및 캐시 (레드/크림슨)
            ".db" or ".sqlite" or ".dat" or ".vmdk" or ".vhd" or ".vhdx" or ".bak" => "#ef4444",

            // 기타 기본값
            _ => "#64748b"
        };
    }

    private class Element
    {
        public DiskItem Item { get; set; } = null!;
        public double Area { get; set; }
    }

    private struct RectBox
    {
        public double X;
        public double Y;
        public double Width;
        public double Height;

        public RectBox(double x, double y, double width, double height)
        {
            X = x;
            Y = y;
            Width = width;
            Height = height;
        }
    }
}
