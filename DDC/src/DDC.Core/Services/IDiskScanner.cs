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
using System.Threading;
using System.Threading.Tasks;
using DDC.Core.Models;

namespace DDC.Core.Services;

/// <summary>
/// 초고속 비동기 디스크 스캔 엔진 인터페이스
/// </summary>
public interface IDiskScanner
{
    /// <summary>
    /// 지정된 루트 경로(예: "C:\")를 비동기로 스캔하여 디렉터리/파일 계층 트리를 구성합니다.
    /// </summary>
    Task<DiskItem> ScanAsync(string rootPath, IProgress<ScanProgress>? progress = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// 스캔된 루트 노드에서 가장 용량이 큰 상위 N개 폴더를 추출합니다.
    /// </summary>
    IReadOnlyList<DiskItem> GetTopFolders(DiskItem root, int count = 20);

    /// <summary>
    /// 스캔된 루트 노드에서 가장 용량이 큰 상위 N개 파일을 추출합니다.
    /// </summary>
    IReadOnlyList<DiskItem> GetTopFiles(DiskItem root, int count = 20);
}
