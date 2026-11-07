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
using DSA.Core.Models;
using DSA.Core.Search;
using Xunit;

namespace DSA.Tests
{
    public class SortingAndFilterTests
    {
        private readonly List<FileItem> _sampleFiles = new()
        {
            new() { Name = "apple.txt", Path = @"C:\Alpha", Size = 100, LastModified = new DateTime(2024, 1, 1), Extension = ".txt" },
            new() { Name = "banana.zip", Path = @"C:\Beta", Size = 5000, LastModified = new DateTime(2024, 2, 1), Extension = ".zip" },
            new() { Name = "cherry.jpg", Path = @"C:\Gamma", Size = 200, LastModified = new DateTime(2024, 3, 1), Extension = ".jpg" },
            new() { Name = "dotori_note.docx", Path = @"C:\Delta", Size = 1500, LastModified = new DateTime(2024, 4, 1), Extension = ".docx" },
            new() { Name = "dotori_archive.zip", Path = @"C:\Epsilon", Size = 10000, LastModified = new DateTime(2024, 5, 1), Extension = ".zip" },
            new() { Name = "MyFolder", Path = @"C:\Zeta", Size = 0, LastModified = new DateTime(2024, 6, 1), IsDirectory = true }
        };

        [Fact]
        public void Sort_ByName_AscendingAndDescending()
        {
            var engine = new SearchEngine();

            var asc = engine.Search(_sampleFiles, "", SortColumn.Name, sortAscending: true);
            Assert.Equal("apple.txt", asc[0].Name);

            var desc = engine.Search(_sampleFiles, "", SortColumn.Name, sortAscending: false);
            Assert.Equal("MyFolder", desc[0].Name);
        }

        [Fact]
        public void Sort_BySize_AscendingAndDescending()
        {
            var engine = new SearchEngine();

            var asc = engine.Search(_sampleFiles, "", SortColumn.Size, sortAscending: true);
            Assert.Equal(0, asc[0].Size); // MyFolder

            var desc = engine.Search(_sampleFiles, "", SortColumn.Size, sortAscending: false);
            Assert.Equal(10000, desc[0].Size); // dotori_archive.zip
        }

        [Fact]
        public void Sort_ByLastModified_AscendingAndDescending()
        {
            var engine = new SearchEngine();

            var asc = engine.Search(_sampleFiles, "", SortColumn.LastModified, sortAscending: true);
            Assert.Equal(new DateTime(2024, 1, 1), asc[0].LastModified);

            var desc = engine.Search(_sampleFiles, "", SortColumn.LastModified, sortAscending: false);
            Assert.Equal(new DateTime(2024, 6, 1), desc[0].LastModified);
        }

        [Fact]
        public void MultiKeyword_And_Search_WorksCorrectly()
        {
            var engine = new SearchEngine();

            // "dotori zip" -> dotori_archive.zip 만 매칭되어야 함 (dotori_note.docx나 banana.zip은 단독)
            var results = engine.Search(_sampleFiles, "dotori zip");
            Assert.Single(results);
            Assert.Equal("dotori_archive.zip", results[0].Name);
        }

        [Fact]
        public void FormattedSize_ReturnsCorrectUnits()
        {
            var dir = new FileItem { IsDirectory = true, Size = 0 };
            Assert.Equal("<DIR>", dir.FormattedSize);

            var b = new FileItem { IsDirectory = false, Size = 500 };
            Assert.Equal("500 B", b.FormattedSize);

            var kb = new FileItem { IsDirectory = false, Size = 1024 * 2 };
            Assert.Equal("2.0 KB", kb.FormattedSize);

            var mb = new FileItem { IsDirectory = false, Size = 1024 * 1024 * 5 };
            Assert.Equal("5.00 MB", mb.FormattedSize);

            var gb = new FileItem { IsDirectory = false, Size = (long)1024 * 1024 * 1024 * 3 };
            Assert.Equal("3.00 GB", gb.FormattedSize);
        }
    }
}
