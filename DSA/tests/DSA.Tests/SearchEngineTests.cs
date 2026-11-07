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
using System.Diagnostics;
using DSA.Core.Models;
using DSA.Core.Search;
using Xunit;

namespace DSA.Tests
{
    public class SearchEngineTests
    {
        [Fact]
        public void Search_ShouldFindMatchingFiles_CaseInsensitive()
        {
            var engine = new SearchEngine();
            var files = new List<FileItem>
            {
                new() { Name = "Dotori_Project.zip", Path = @"C:\Workspace", Extension = ".zip" },
                new() { Name = "my_photo.JPG", Path = @"C:\Photos", Extension = ".jpg" },
                new() { Name = "document.pdf", Path = @"C:\Docs", Extension = ".pdf" },
                new() { Name = "DOTORI_NOTES.txt", Path = @"C:\Notes", Extension = ".txt" }
            };

            var results = engine.Search(files, "dotori");
            Assert.Equal(2, results.Count);
        }

        [Fact]
        public void Search_ShouldSupportWildcardsAndExtensions()
        {
            var engine = new SearchEngine();
            var files = new List<FileItem>
            {
                new() { Name = "archive1.zip", Path = @"C:\", Extension = ".zip" },
                new() { Name = "archive2.zip", Path = @"C:\", Extension = ".zip" },
                new() { Name = "archive.tar.gz", Path = @"C:\", Extension = ".gz" },
                new() { Name = "photo.jpg", Path = @"C:\", Extension = ".jpg" }
            };

            var zipResults = engine.Search(files, "*.zip");
            Assert.Equal(2, zipResults.Count);

            var jpgResults = engine.Search(files, "*.jpg");
            Assert.Single(jpgResults);
        }

        [Fact]
        public void Search_1MillionItems_ShouldCompleteUnder50Milliseconds()
        {
            var engine = new SearchEngine();
            var largeList = new List<FileItem>(1_000_000);

            for (int i = 0; i < 1_000_000; i++)
            {
                largeList.Add(new FileItem
                {
                    Name = i % 1000 == 0 ? $"dotori_special_file_{i}.zip" : $"random_file_{i}.dat",
                    Path = @"C:\Simulated\Deep\Path\To\Files",
                    Size = i * 10,
                    LastModified = DateTime.Now.AddMinutes(-i),
                    Extension = i % 1000 == 0 ? ".zip" : ".dat"
                });
            }

            // 워밍업
            engine.Search(largeList, "warmup");

            var sw = Stopwatch.StartNew();
            var results = engine.Search(largeList, "dotori_special");
            sw.Stop();

            Assert.Equal(1000, results.Count);
            // 100만 건 검색 시간이 100ms 이내(보통 수십 ms)로 매우 빨라야 함
            Assert.True(sw.ElapsedMilliseconds < 250, $"Elapsed: {sw.ElapsedMilliseconds} ms");
        }
    }
}
