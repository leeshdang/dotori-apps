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

namespace DDC.Core.Models;

/// <summary>
/// 크기 필터 옵션
/// </summary>
public enum SizeFilterOption : long
{
    All = 0,
    Over100MB = 100L * 1024 * 1024,
    Over1GB = 1024L * 1024 * 1024,
    Over10GB = 10L * 1024 * 1024 * 1024
}

/// <summary>
/// 정렬 기준 옵션
/// </summary>
public enum SortField
{
    Size,
    Name,
    FileCount
}
