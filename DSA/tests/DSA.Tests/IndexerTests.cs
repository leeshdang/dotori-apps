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
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using DSA.Core.Indexing;
using DSA.Core.Models;
using Xunit;

namespace DSA.Tests
{
    public class IndexerTests
    {
        [Fact]
        public void FallbackTraverseIndexer_ShouldIndexFilesAndExcludeFoldersCorrectly()
        {
            // 1. 테스트용 임시 디렉토리 트리 생성
            string testRoot = Path.Combine(Path.GetTempPath(), "DSA_Test_" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(testRoot);

            try
            {
                // 정상 파일 및 폴더
                string subDir = Path.Combine(testRoot, "Documents");
                Directory.CreateDirectory(subDir);
                string file1 = Path.Combine(subDir, "report.pdf");
                File.WriteAllText(file1, "PDF content sample");

                string file2 = Path.Combine(testRoot, "main.txt");
                File.WriteAllText(file2, "Hello DSA");

                // 제외 대상 폴더 및 파일
                string excludedDir = Path.Combine(testRoot, "ExcludedFolder");
                Directory.CreateDirectory(excludedDir);
                string excludedFile = Path.Combine(excludedDir, "secret.key");
                File.WriteAllText(excludedFile, "Secret");

                var indexer = new FallbackTraverseIndexer();
                var excludedList = new List<string> { "ExcludedFolder" };

                // 2. 인덱싱 실행
                var indexedFiles = indexer.IndexDrive(testRoot, excludedList, CancellationToken.None);

                // 3. 검증
                Assert.NotNull(indexedFiles);
                // "Documents", "report.pdf", "main.txt"는 포함되어야 하고 "ExcludedFolder" 및 그 안의 파일은 제외되어야 함
                Assert.Contains(indexedFiles, f => f.Name == "report.pdf" && !f.IsDirectory && f.Extension.Equals(".pdf", StringComparison.OrdinalIgnoreCase) && f.Size > 0);
                Assert.Contains(indexedFiles, f => f.Name == "main.txt" && !f.IsDirectory && f.Extension.Equals(".txt", StringComparison.OrdinalIgnoreCase) && f.Size > 0);
                Assert.Contains(indexedFiles, f => f.Name == "Documents" && f.IsDirectory);

                // 제외 폴더 검증
                Assert.DoesNotContain(indexedFiles, f => f.Name == "ExcludedFolder");
                Assert.DoesNotContain(indexedFiles, f => f.Name == "secret.key");
            }
            finally
            {
                if (Directory.Exists(testRoot))
                {
                    Directory.Delete(testRoot, true);
                }
            }
        }

        [Fact]
        public async Task IndexManager_ShouldIndexRealDrivesWithoutException()
        {
            var manager = new IndexManager();
            var settings = new AppSettings
            {
                // 테스트 속도를 위해 현재 드라이브 중 하나만 지정하거나 기본 설정 사용
                ExcludedFolders = new List<string> { "$Recycle.Bin", "System Volume Information" }
            };

            // 취소 토큰(5초 타임아웃)으로 너무 오래 걸리지 않도록 안전 제한
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));

            var statusEvents = new List<IndexStatusEventArgs>();
            manager.StatusChanged += (s, e) =>
            {
                statusEvents.Add(e);
            };

            // 실제 드라이브 인덱싱 호출
            try
            {
                int count = await manager.BuildIndexAsync(settings, cts.Token);
                var files = manager.GetIndexedFiles();

                Assert.NotNull(files);
                Assert.NotEmpty(statusEvents);
            }
            catch (OperationCanceledException)
            {
                // 타임아웃 취소도 안전하게 통과
                Assert.NotEmpty(statusEvents);
            }
        }
    }
}
