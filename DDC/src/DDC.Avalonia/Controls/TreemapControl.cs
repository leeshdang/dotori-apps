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
using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Media;
using DDC.Core.Models;
using DDC.Core.Treemap;

namespace DDC.Avalonia.Controls;

/// <summary>
/// Avalonia DrawingContext 기반 Squarified Treemap 커스텀 컨트롤
/// </summary>
public class TreemapControl : Control
{
    private List<TreemapRectangle> _layoutRectangles = new();
    private TreemapRectangle? _hoveredRect;

    public static readonly StyledProperty<DiskItem?> RootItemProperty =
        AvaloniaProperty.Register<TreemapControl, DiskItem?>(nameof(RootItem));

    public static readonly StyledProperty<DiskItem?> SelectedItemProperty =
        AvaloniaProperty.Register<TreemapControl, DiskItem?>(
            nameof(SelectedItem),
            defaultBindingMode: global::Avalonia.Data.BindingMode.TwoWay);

    public DiskItem? RootItem
    {
        get => GetValue(RootItemProperty);
        set => SetValue(RootItemProperty, value);
    }

    public DiskItem? SelectedItem
    {
        get => GetValue(SelectedItemProperty);
        set => SetValue(SelectedItemProperty, value);
    }

    public event EventHandler<DiskItem>? ItemClicked;

    static TreemapControl()
    {
        AffectsRender<TreemapControl>(RootItemProperty, SelectedItemProperty);
    }

    public TreemapControl()
    {
        ClipToBounds = true;
        Cursor = new Cursor(StandardCursorType.Hand);
    }

    protected override void OnPropertyChanged(AvaloniaPropertyChangedEventArgs change)
    {
        base.OnPropertyChanged(change);

        if (change.Property == RootItemProperty || change.Property == BoundsProperty)
        {
            InvalidateTreemap();
        }
    }

    public void InvalidateTreemap()
    {
        if (Bounds.Width <= 10 || Bounds.Height <= 10 || RootItem == null)
        {
            _layoutRectangles.Clear();
            InvalidateVisual();
            return;
        }

        var targetNode = RootItem;
        if (!targetNode.IsDirectory && targetNode.Parent != null)
        {
            targetNode = targetNode.Parent;
        }

        _layoutRectangles = SquarifiedTreemap.ComputeLayout(targetNode, Bounds.Width, Bounds.Height, maxItems: 250);
        InvalidateVisual();
    }

    public override void Render(DrawingContext context)
    {
        base.Render(context);

        var bounds = Bounds;
        if (bounds.Width <= 10 || bounds.Height <= 10) return;

        // 배경
        context.FillRectangle(new SolidColorBrush(Color.FromArgb(25, 255, 255, 255)), new Rect(0, 0, bounds.Width, bounds.Height));

        if (_layoutRectangles.Count == 0)
        {
            var placeholderFt = new FormattedText(
                "분석이 완료되면 이곳에 트리맵 시각화가 표시됩니다.",
                CultureInfo.CurrentCulture,
                FlowDirection.LeftToRight,
                Typeface.Default,
                13,
                new SolidColorBrush(Color.FromArgb(140, 160, 175, 190)));

            context.DrawText(placeholderFt, new Point(
                Math.Max(10, (bounds.Width - placeholderFt.Width) / 2),
                Math.Max(10, (bounds.Height - placeholderFt.Height) / 2)));
            return;
        }

        var borderPen = new Pen(new SolidColorBrush(Color.FromArgb(200, 15, 23, 42)), 1);
        var highlightPen = new Pen(new SolidColorBrush(Colors.White), 2);
        var selectedPen = new Pen(new SolidColorBrush(Color.FromRgb(56, 189, 248)), 2.5);

        foreach (var tile in _layoutRectangles)
        {
            if (!tile.IsVisible) continue;

            var rect = new Rect(tile.X, tile.Y, tile.Width, tile.Height);

            Color baseColor;
            try
            {
                baseColor = Color.Parse(tile.ColorHex);
            }
            catch
            {
                baseColor = Color.FromRgb(59, 130, 246);
            }

            bool isSelected = SelectedItem != null && ReferenceEquals(SelectedItem, tile.Item);
            bool isHovered = _hoveredRect != null && ReferenceEquals(_hoveredRect.Item, tile.Item);

            if (isHovered)
            {
                baseColor = Color.FromArgb(
                    baseColor.A,
                    (byte)Math.Min(255, baseColor.R + 40),
                    (byte)Math.Min(255, baseColor.G + 40),
                    (byte)Math.Min(255, baseColor.B + 40));
            }

            var brush = new SolidColorBrush(baseColor);
            var pen = isSelected ? selectedPen : (isHovered ? highlightPen : borderPen);

            context.FillRectangle(brush, rect);
            context.DrawRectangle(pen, rect);

            // 라벨 표시 (여유 공간이 있을 때)
            if (tile.ShowLabel && tile.Width > 55 && tile.Height > 26)
            {
                string nameText = tile.Item.Name;
                string sizeText = tile.Item.FormattedSize;

                var ftName = new FormattedText(
                    nameText,
                    CultureInfo.CurrentCulture,
                    FlowDirection.LeftToRight,
                    new Typeface(FontFamily.Default, FontStyle.Normal, FontWeight.SemiBold),
                    11,
                    Brushes.White)
                {
                    MaxTextWidth = Math.Max(10, tile.Width - 8),
                    MaxTextHeight = Math.Max(10, (tile.Height / 2) - 2)
                };

                context.DrawText(ftName, new Point(tile.X + 4, tile.Y + 3));

                if (tile.Height >= 42)
                {
                    var ftSize = new FormattedText(
                        sizeText,
                        CultureInfo.CurrentCulture,
                        FlowDirection.LeftToRight,
                        Typeface.Default,
                        10,
                        new SolidColorBrush(Color.FromArgb(220, 255, 255, 255)))
                    {
                        MaxTextWidth = Math.Max(10, tile.Width - 8),
                        MaxTextHeight = 16
                    };

                    context.DrawText(ftSize, new Point(tile.X + 4, tile.Y + 18));
                }
            }
        }
    }

    protected override void OnPointerMoved(PointerEventArgs e)
    {
        base.OnPointerMoved(e);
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
                ToolTip.SetTip(this, $"{item.Name}\n크기: {item.FormattedSize} ({item.FormattedPercentage})\n경로: {item.FullPath}");
                ToolTip.SetIsOpen(this, true);
            }
            else
            {
                ToolTip.SetIsOpen(this, false);
            }

            InvalidateVisual();
        }
    }

    protected override void OnPointerExited(PointerEventArgs e)
    {
        base.OnPointerExited(e);
        _hoveredRect = null;
        ToolTip.SetIsOpen(this, false);
        InvalidateVisual();
    }

    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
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
