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
using System.ComponentModel;
using System.Runtime.CompilerServices;
using DDC.Core.Utils;

namespace DDC.Core.Models;

/// <summary>
/// 디스크 내 파일 또는 디렉터리 항목을 나타내는 핵심 모델 클래스
/// 메모리 효율성을 위해 필요한 핵심 메타데이터만 캡슐화합니다.
/// </summary>
public class DiskItem : INotifyPropertyChanged
{
    private bool _isExpanded;
    private bool _isSelected;

    public string Name { get; set; } = string.Empty;
    public string FullPath { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public int FileCount { get; set; }
    public int FolderCount { get; set; }
    public bool IsDirectory { get; set; }
    public DateTime LastModified { get; set; }
    public string Extension { get; set; } = string.Empty;

    public DiskItem? Parent { get; set; }
    public List<DiskItem> Children { get; set; } = new();

    /// <summary>
    /// 부모 폴더 크기 대비 점유율 (0.0 ~ 100.0)
    /// </summary>
    public double PercentageOfParent { get; set; }

    /// <summary>
    /// 루트 드라이브/선택 드라이브 크기 대비 점유율 (0.0 ~ 100.0)
    /// </summary>
    public double PercentageOfRoot { get; set; }

    public string FormattedSize => ByteSizeFormatter.Format(SizeBytes);

    public string FormattedPercentage => $"{PercentageOfRoot:F1}%";

    public string FormattedFileCount => FileCount.ToString("N0");

    public string FormattedFolderCount => FolderCount.ToString("N0");

    public bool IsExpanded
    {
        get => _isExpanded;
        set
        {
            if (_isExpanded != value)
            {
                _isExpanded = value;
                OnPropertyChanged();
            }
        }
    }

    public bool IsSelected
    {
        get => _isSelected;
        set
        {
            if (_isSelected != value)
            {
                _isSelected = value;
                OnPropertyChanged();
            }
        }
    }

    public event PropertyChangedEventHandler? PropertyChanged;

    protected virtual void OnPropertyChanged([CallerMemberName] string? propertyName = null)
    {
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
    }

    public override string ToString() => $"{Name} ({FormattedSize})";
}
