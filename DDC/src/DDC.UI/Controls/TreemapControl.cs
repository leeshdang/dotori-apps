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
using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using DDC.Core.Models;
using DDC.Core.Treemap;

namespace DDC.UI.Controls;

/// <summary>
/// 초고속 DrawingVisual 기반의 Squarified Treemap 커스텀 컨트롤
/// - 수백~수천 개 타일 무지연 렌더링
/// - 마우스 호버 시 툴팁 및 하이라이트
/// - 클릭 시 DiskItem 선택 이벤트 전파
/// </summary>
public class TreemapControl : FrameworkElement
{
    private readonly VisualCollection _visuals;
    private readonly DrawingVisual _drawingVisual;
    private List<TreemapRectangle> _layoutRectangles = new();
    private TreemapRectangle? _hoveredRect;
    private readonly ToolTip _toolTip;

    public static readonly DependencyProperty RootItemProperty =
        DependencyProperty.Register(
            nameof(RootItem),
            typeof(DiskItem),
            typeof(TreemapControl),
            new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender, OnDataChanged));

    public static readonly DependencyProperty SelectedItemProperty =
        DependencyProperty.Register(
            nameof(SelectedItem),
            typeof(DiskItem),
            typeof(TreemapControl),
            new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, OnSelectedItemChanged));

    public DiskItem? RootItem
    {
        get => (DiskItem?)GetValue(RootItemProperty);
        set => SetValue(RootItemProperty, value);
    }

    public DiskItem? SelectedItem
    {
        get => (DiskItem?)GetValue(SelectedItemProperty);
        set => SetValue(SelectedItemProperty, value);
    }

    public event EventHandler<DiskItem>? ItemClicked;

    public TreemapControl()
    {
        _visuals = new VisualCollection(this);
        _drawingVisual = new DrawingVisual();
        _visuals.Add(_drawingVisual);

        _toolTip = new ToolTip
        {
            StaysOpen = true,
            IsOpen = false
        };
        ToolTip = _toolTip;
        ToolTipService.SetInitialShowDelay(this, 0);

        ClipToBounds = true;
        Cursor = Cursors.Hand;

        MouseMove += OnMouseMove;
        MouseLeave += OnMouseLeave;
        MouseLeftButtonUp += OnMouseLeftButtonUp;
        SizeChanged += (s, e) => InvalidateTreemap();
    }

    protected override int VisualChildrenCount => _visuals.Count;

    protected override Visual GetVisualChild(int index) => _visuals[index];

    private static void OnDataChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    {
        if (d is TreemapControl control)
        {
            control.InvalidateTreemap();
        }
    }

    private static void OnSelectedItemChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    {
        if (d is TreemapControl control)
        {
            control.RenderTreemap();
        }
    }

    public void InvalidateTreemap()
    {
        if (ActualWidth <= 10 || ActualHeight <= 10 || RootItem == null)
        {
            _layoutRectangles.Clear();
            RenderTreemap();
            return;
        }

        // 자식이 있는 폴더인지 확인, 없으면 부모를 대상으로
        var targetNode = RootItem;
        if (!targetNode.IsDirectory && targetNode.Parent != null)
        {
            targetNode = targetNode.Parent;
        }

        _layoutRectangles = SquarifiedTreemap.ComputeLayout(targetNode, ActualWidth, ActualHeight, maxItems: 200);
        RenderTreemap();
    }

    private void RenderTreemap()
    {
        using var dc = _drawingVisual.RenderOpen();

        // 배경
        dc.DrawRectangle(Brushes.Transparent, null, new Rect(0, 0, ActualWidth, ActualHeight));

        if (_layoutRectangles.Count == 0)
        {
            var text = new FormattedText(
                "분석이 완료되면 이곳에 트리맵 시각화가 표시됩니다.",
                CultureInfo.CurrentCulture,
                FlowDirection.LeftToRight,
                new Typeface("Segoe UI"),
                13,
                new SolidColorBrush(Color.FromArgb(120, 150, 160, 180)),
                VisualTreeHelper.GetDpi(this).PixelsPerDip);

            dc.DrawText(text, new Point(Math.Max(10, (ActualWidth - text.Width) / 2), Math.Max(10, (ActualHeight - text.Height) / 2)));
            return;
        }

        var dpi = VisualTreeHelper.GetDpi(this).PixelsPerDip;
        var typeface = new Typeface(new FontFamily("Segoe UI"), FontStyles.Normal, FontWeights.SemiBold, FontStretches.Normal);
        var subTypeface = new Typeface(new FontFamily("Segoe UI"), FontStyles.Normal, FontWeights.Normal, FontStretches.Normal);

        var borderPen = new Pen(new SolidColorBrush(Color.FromArgb(180, 15, 23, 42)), 1);
        borderPen.Freeze();

        var highlightPen = new Pen(new SolidColorBrush(Color.FromRgb(255, 255, 255)), 2);
        highlightPen.Freeze();

        var selectedPen = new Pen(new SolidColorBrush(Color.FromRgb(56, 189, 248)), 2.5);
        selectedPen.Freeze();

        foreach (var tile in _layoutRectangles)
        {
            if (!tile.IsVisible) continue;

            var rect = new Rect(tile.X, tile.Y, tile.Width, tile.Height);

            Color baseColor;
            try
            {
                baseColor = (Color)ColorConverter.ConvertFromString(tile.ColorHex);
            }
            catch
            {
                baseColor = Color.FromRgb(59, 130, 246);
            }

            bool isSelected = SelectedItem != null && ReferenceEquals(SelectedItem, tile.Item);
            bool isHovered = _hoveredRect != null && ReferenceEquals(_hoveredRect.Item, tile.Item);

            // 호버 시 밝기 살짝 상승
            if (isHovered)
            {
                baseColor = Color.FromArgb(
                    baseColor.A,
                    (byte)Math.Min(255, baseColor.R + 35),
                    (byte)Math.Min(255, baseColor.G + 35),
                    (byte)Math.Min(255, baseColor.B + 35));
            }

            var brush = new SolidColorBrush(baseColor);
            brush.Freeze();

            Pen currentPen = isSelected ? selectedPen : (isHovered ? highlightPen : borderPen);

            dc.DrawRectangle(brush, currentPen, rect);

            // 라벨 표시 (충분한 공간이 있을 때)
            if (tile.ShowLabel && tile.Width > 50 && tile.Height > 26)
            {
                string nameText = tile.Item.Name;
                string sizeText = tile.Item.FormattedSize;

                var ftName = new FormattedText(
                    nameText,
                    CultureInfo.CurrentCulture,
                    FlowDirection.LeftToRight,
                    typeface,
                    11,
                    Brushes.White,
                    dpi)
                {
                    MaxTextWidth = Math.Max(10, tile.Width - 6),
                    MaxTextHeight = Math.Max(10, (tile.Height / 2) - 2),
                    Trimming = TextTrimming.CharacterEllipsis
                };

                dc.DrawText(ftName, new Point(tile.X + 4, tile.Y + 3));

                if (tile.Height >= 42)
                {
                    var ftSize = new FormattedText(
                        sizeText,
                        CultureInfo.CurrentCulture,
                        FlowDirection.LeftToRight,
                        subTypeface,
                        10,
                        new SolidColorBrush(Color.FromArgb(220, 255, 255, 255)),
                        dpi)
                    {
                        MaxTextWidth = Math.Max(10, tile.Width - 6),
                        MaxTextHeight = 16,
                        Trimming = TextTrimming.CharacterEllipsis
                    };

                    dc.DrawText(ftSize, new Point(tile.X + 4, tile.Y + 18));
                }
            }
        }
    }

    private void OnMouseMove(object sender, MouseEventArgs e)
    {
        var pos = e.GetPosition(this);
        var hit = _layoutRectangles.FindLast(r =>
            pos.X >= r.X && pos.X <= r.X + r.Width &&
            pos.Y >= r.Y && pos.Y <= r.Y + r.Height);

        if (!ReferenceEquals(hit, _hoveredRect))
        {
            _hoveredRect = hit;
            if (_hoveredRect != null)
            {
                var item = _hoveredRect.Item;
                _toolTip.Content = $"{item.Name}\n크기: {item.FormattedSize} ({item.FormattedPercentage})\n경로: {item.FullPath}";
                _toolTip.IsOpen = true;
            }
            else
            {
                _toolTip.IsOpen = false;
            }

            RenderTreemap();
        }
    }

    private void OnMouseLeave(object sender, MouseEventArgs e)
    {
        _hoveredRect = null;
        _toolTip.IsOpen = false;
        RenderTreemap();
    }

    private void OnMouseLeftButtonUp(object sender, MouseButtonEventArgs e)
    {
        var pos = e.GetPosition(this);
        var hit = _layoutRectangles.FindLast(r =>
            pos.X >= r.X && pos.X <= r.X + r.Width &&
            pos.Y >= r.Y && pos.Y <= r.Y + r.Height);

        if (hit != null)
        {
            SelectedItem = hit.Item;
            ItemClicked?.Invoke(this, hit.Item);
        }
    }
}
