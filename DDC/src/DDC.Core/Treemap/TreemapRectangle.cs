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

using DDC.Core.Models;

namespace DDC.Core.Treemap;

/// <summary>
/// Treemap 렌더링을 위한 개별 사각형 타일 모델
/// </summary>
public class TreemapRectangle
{
    public double X { get; set; }
    public double Y { get; set; }
    public double Width { get; set; }
    public double Height { get; set; }

    public DiskItem Item { get; set; } = null!;
    public string ColorHex { get; set; } = "#3498db";
    public string BorderColorHex { get; set; } = "#1e293b";

    public bool IsVisible => Width >= 4 && Height >= 4;
    public bool ShowLabel => Width >= 45 && Height >= 24;

    public override string ToString() => $"{Item.Name} [{X:F1},{Y:F1} {Width:F1}x{Height:F1}]";
}
