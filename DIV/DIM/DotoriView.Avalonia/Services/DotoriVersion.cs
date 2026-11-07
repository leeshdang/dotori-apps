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

namespace DotoriView.Avalonia.Services;

public static class DotoriVersion
{
    // dotori-version_update.md 규칙: [PREFIX]-YYYYMMDD_HHMM
    // 빌드 타임스탬프 기반 자동 버전 생성
    public static string Value { get; } = GenerateVersion();

    private static string GenerateVersion()
    {
        // 2026-10-24 기준
        var now = DateTime.Now;
        return $"DIV-{now:yyyyMMdd_HHmm}";
    }
}